import { mountInHost, type HostHandle } from "../../utils/host";
import { MessageView } from "./Message";
import { EXIT_MS } from "../../hooks/usePresence";
import { isStacked, layoutStack, setStack } from "./stack";

let messageId = 0;

interface ActiveMessage {
  root: HostHandle;
  wrapper: HTMLElement;
  /** Animate out and clean up (programmatic close: does not fire onDismiss). */
  close: () => void;
  /** Re-render with the current config (used by update). */
  render: () => void;
}
const activeMessages = new Map<number, ActiveMessage>();
/** Live config per id, also for messages still waiting in the queue. */
const messageConfigs = new Map<number, MessageConfig>();
const messageQueue: Array<() => void> = [];
let isProcessingQueue = false;

// Enhanced configuration
export interface MessageConfig {
  /**
   * Identifies a message. Calling message() again with the same key updates
   * the one already showing instead of stacking a new one.
   */
  key?: string | number;
  text?: string;
  description?: string;
  type?: "success" | "error" | "info" | "warning" | "loading";
  variant?: "default" | "solid" | "minimal" | "outlined" | "ghost";
  duration?: number;
  position?: "top-right" | "top-left" | "bottom-right" | "bottom-left" | "top" | "bottom";
  closable?: boolean;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
  radius?: "none" | "sm" | "md" | "lg" | "xl" | "full";
  maxCount?: number;
  pauseOnHover?: boolean;
  showProgress?: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
  onClose?: () => void;
  persistent?: boolean;
  /** Extra classes for inner parts of the message. */
  classNames?: import("./Message").MessageProps["classNames"];
  styles?: import("./Message").MessageProps["styles"];
  className?: string;
  priority?: "low" | "normal" | "high";
  /**
   * Stack messages Sonner-style: the newest in front, older ones peeking
   * behind, fanned out on hover or focus. Set it for a position (applies to
   * every message there), usually once with message.config({ stack: true }).
   */
  stack?: boolean;
}

// Type for valid positions
type ValidPosition = "top-right" | "top-left" | "bottom-right" | "bottom-left" | "top" | "bottom";

const VALID_POSITIONS: ValidPosition[] = [
  "top-right",
  "top-left",
  "bottom-right",
  "bottom-left",
  "top",
  "bottom",
];

const defaultConfig: Required<
  Omit<
    MessageConfig,
    "key" | "text" | "description" | "action" | "onClose" | "className" | "classNames" | "styles"
  >
> = {
  type: "info",
  variant: "default",
  duration: 4000,
  position: "top-right",
  closable: true,
  size: "md",
  showIcon: true,
  radius: "lg",
  maxCount: 5,
  pauseOnHover: true,
  showProgress: false,
  persistent: false,
  priority: "normal",
  stack: false,
};

const getContainer = (position: string) => {
  if (typeof document === "undefined") return;

  const containerId = `message-container-${position}`;
  let container = document.getElementById(containerId);

  if (!container) {
    container = document.createElement("div");
    container.id = containerId;
    container.style.cssText = `
      position: fixed;
      z-index: 9999;
      pointer-events: none;
      display: flex;
      flex-direction: column;
      gap: 8px;
      ${getPositionStyle(position)}
      max-height: 100vh;
      overflow: visible;
    `;

    document.body.appendChild(container);

    // notifications in the same corner make room for the messages (see Notification)
    if (typeof ResizeObserver !== "undefined")
      new ResizeObserver(([entry]) => {
        const height = entry.contentRect.height;
        document.documentElement.style.setProperty(
          `--sb-message-${position}`,
          `${height && height + 8}px`,
        );
      }).observe(container);
  }

  return container;
};

const getPositionStyle = (position: string) => {
  const positions: Record<string, string> = {
    "top-right": "top: 1rem; right: 1rem; align-items: flex-end;",
    "top-left": "top: 1rem; left: 1rem; align-items: flex-start;",
    "bottom-right":
      "bottom: 1rem; right: 1rem; align-items: flex-end; flex-direction: column-reverse;",
    "bottom-left":
      "bottom: 1rem; left: 1rem; align-items: flex-start; flex-direction: column-reverse;",
    top: "top: 1rem; left: 50%; transform: translateX(-50%); align-items: center;",
    bottom:
      "bottom: 1rem; left: 50%; transform: translateX(-50%); align-items: center; flex-direction: column-reverse;",
  };

  return positions[position] || positions["top-right"];
};

const enforceMaxCount = (position: string, maxCount: number) => {
  const container = getContainer(position);
  if (!container || maxCount <= 0) return;

  const messages = (Array.from(container.children) as HTMLElement[]).filter(
    (el) => !el.dataset.leaving,
  );
  if (messages.length >= maxCount) {
    // Remove oldest messages (from the bottom of the visual stack)
    const removeCount = messages.length - maxCount + 1;
    const messagesToRemove = position.includes("bottom")
      ? messages.slice(-removeCount) // Remove from end for bottom positions
      : messages.slice(0, removeCount); // Remove from start for top positions

    for (const item of messagesToRemove) dismissMessage(Number(item.id.slice("message-".length)));
  }
};

const dismissMessage = (id: number) => {
  const messageData = activeMessages.get(id);
  if (!messageData) {
    messageConfigs.delete(id); // still queued: never show it
    return;
  }

  messageData.close();
};

const processMessageQueue = () => {
  if (isProcessingQueue || messageQueue.length === 0) return;

  isProcessingQueue = true;

  try {
    const nextMessage = messageQueue.shift();
    if (nextMessage) {
      nextMessage();
    }
  } catch (error) {
    console.warn("Error processing message queue:", error);
  } finally {
    isProcessingQueue = false;
  }

  // Process next if any
  if (messageQueue.length > 0) {
    setTimeout(processMessageQueue, 100);
  }
};

const message = (config: MessageConfig) => {
  // Input validation
  if (!config || typeof config !== "object") {
    console.warn("Invalid message config provided");
    return -1;
  }

  if (config.key !== undefined) {
    for (const [existingId, existing] of messageConfigs) {
      if (existing.key === config.key) {
        updateMessage(existingId, config);
        return existingId;
      }
    }
  }

  const mergedConfig = { ...defaultConfig, ...config };
  const { position, maxCount, priority } = mergedConfig;

  // Validate position
  if (VALID_POSITIONS.indexOf(position as ValidPosition) === -1) {
    console.warn(`Invalid position "${position}". Using default "top-right".`);
    mergedConfig.position = "top-right";
  }

  // Allocate the id now, so the caller can update/dismiss a message that is
  // still waiting in the queue.
  const id = ++messageId;
  messageConfigs.set(id, mergedConfig);

  const createMessage = () => {
    try {
      const container = getContainer(mergedConfig.position);

      if (typeof document === "undefined" || !container) return id;
      if (!messageConfigs.has(id)) return id; // dismissed before it was shown
      setStack(container, !!mergedConfig.stack);

      // Enforce max count
      enforceMaxCount(mergedConfig.position, maxCount);

      const wrapper = document.createElement("div");
      wrapper.id = `message-${id}`;

      const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      wrapper.className = "sb-message-wrapper";
      wrapper.style.cssText = `
        pointer-events: auto;
        max-width: calc(100vw - 2rem);
        margin-bottom: 8px;
        position: relative;
        z-index: ${1000 + id};
      `;

      // Insert based on priority and position behavior
      if (priority === "high") {
        container.insertBefore(wrapper, container.firstChild);
      } else {
        // For normal priority, add to the end (top of visual stack)
        if (mergedConfig.position.includes("bottom")) {
          container.insertBefore(wrapper, container.firstChild);
        } else {
          container.appendChild(wrapper);
        }
      }

      if (isStacked(container)) {
        // share the stack's one grid cell from the start, so nothing reflows
        wrapper.style.gridArea = "1 / 1";
        wrapper.style.marginBottom = "0px";
      }

      const root = mountInHost(wrapper);

      let dismissed = false;
      const dismissMessage = () => {
        if (dismissed) return;
        dismissed = true;
        // A new message with the same key may arrive during the exit.
        messageConfigs.delete(id);
        wrapper.inert = true;
        wrapper.dataset.leaving = "true";
        wrapper.style.pointerEvents = "none";
        if (isStacked(container)) layoutStack(container);
        render();
        setTimeout(
          () => {
            // Animate the remaining wrappers from their previous positions.
            const siblings =
              reduced() || isStacked(container)
                ? []
                : Array.from(container.children).filter((el) => el !== wrapper);
            const tops = siblings.map((el) => el.getBoundingClientRect().top);
            root.unmount();
            wrapper.remove();
            activeMessages.delete(id);
            if (isStacked(container)) layoutStack(container);
            siblings.forEach((el, i) => {
              const dy = tops[i] - el.getBoundingClientRect().top;
              if (dy)
                el.animate?.([{ transform: "translateY(" + dy + "px)" }, { transform: "none" }], {
                  duration: 160,
                  easing: "ease-out",
                });
            });
            mergedConfig.onClose?.();
          },
          reduced() ? 0 : EXIT_MS,
        );
      };

      const render = () => {
        // `key` names the message for update(); spread into JSX it would be
        // read as React's own key (a warning on React 18), so it stays out.
        const { key: _key, ...view } = mergedConfig;
        root.render(
          <MessageView
            {...view}
            leaving={dismissed}
            type={mergedConfig.type ?? "info"}
            id={id}
            onClose={dismissMessage}
          />,
        );
      };

      // Track the message
      activeMessages.set(id, { root, wrapper, close: dismissMessage, render });
      render();

      if (isStacked(container)) requestAnimationFrame(() => layoutStack(container));

      return id;
    } catch (error) {
      console.error("Error creating message:", error);
      return -1;
    }
  };

  // Handle priority queueing
  if (priority === "high") {
    createMessage();
  } else {
    messageQueue.push(createMessage);
    processMessageQueue();
  }
  return id;
};

type MessageInput = string | Omit<MessageConfig, "type">;
const toConfig = (input: MessageInput): Omit<MessageConfig, "type"> =>
  typeof input === "string" ? { text: input } : input;

/** Change a message that is showing (or queued): text, type, duration... */
const updateMessage = (id: number, patch: string | MessageConfig) => {
  const config = messageConfigs.get(id);
  if (!config) return;
  Object.assign(config, typeof patch === "string" ? { text: patch } : patch);
  activeMessages.get(id)?.render();
};

type PromiseMessages<T> = {
  loading: MessageInput;
  success: MessageInput | ((value: T) => MessageInput);
  error: MessageInput | ((error: unknown) => MessageInput);
};

/**
 * Show a loading message while `promise` runs, then turn it into a success
 * or error message. Returns the same promise, so you can still await it.
 */
const promiseMessage = <T,>(
  promise: Promise<T> | (() => Promise<T>),
  messages: PromiseMessages<T>,
  options: Omit<MessageConfig, "type" | "text"> = {},
): Promise<T> => {
  const p = typeof promise === "function" ? promise() : promise;
  const id = message({ ...options, ...toConfig(messages.loading), type: "loading" });
  const settle = (type: "success" | "error", input: MessageInput) =>
    updateMessage(id, {
      duration: options.duration ?? defaultConfig.duration,
      ...toConfig(input),
      type,
    });
  p.then(
    (value) =>
      settle(
        "success",
        typeof messages.success === "function" ? messages.success(value) : messages.success,
      ),
    (error) =>
      settle(
        "error",
        typeof messages.error === "function" ? messages.error(error) : messages.error,
      ),
  );
  return p;
};

// Enhanced static methods with better typing
const createMessageMethod = (type: "success" | "error" | "info" | "warning" | "loading") => {
  return (config: string | Omit<MessageConfig, "type">): number => {
    if (typeof config === "string") {
      return message({ text: config, type });
    }
    return message({ ...config, type });
  };
};

// Public API methods
const messageAPI = Object.assign(message, {
  success: createMessageMethod("success"),
  error: createMessageMethod("error"),
  info: createMessageMethod("info"),
  warning: createMessageMethod("warning"),
  /** Spinner message that stays until you update() or dismiss() it. */
  loading: createMessageMethod("loading"),
  update: updateMessage,
  promise: promiseMessage,

  // Utility methods
  dismiss: (id: number) => dismissMessage(id),
  dismissAll: (position?: string) => {
    activeMessages.forEach((entry, id) => {
      if (!position || entry.wrapper.parentElement?.id === `message-container-${position}`) {
        dismissMessage(id);
      }
    });
    if (!position) messageQueue.length = 0;
  },

  // Configuration
  config: (newDefaults: Partial<typeof defaultConfig>) => {
    Object.assign(defaultConfig, newDefaults);
  },

  // Get active message count
  getCount: (position?: string) => {
    if (position) {
      const container = document.getElementById(`message-container-${position}`);
      return container ? container.children.length : 0;
    }
    return activeMessages.size;
  },

  // Check if messages can be added (respects maxCount)
  canAddMessage: (position: ValidPosition = "top-right", maxCount = 5) => {
    const container = document.getElementById(`message-container-${position}`);
    const currentCount = container ? container.children.length : 0;
    return currentCount < maxCount;
  },

  // Clear all messages from all positions (and anything still queued)
  clear: () => {
    messageQueue.length = 0;
    activeMessages.forEach((_, id) => dismissMessage(id));
    messageConfigs.forEach((_, id) => {
      if (!activeMessages.has(id)) messageConfigs.delete(id);
    });
  },
});

export default messageAPI;
