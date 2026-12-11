import { mountInHost, type HostHandle } from "../../utils/host";
import Message from "./Message";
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
interface MessageConfig {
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
  size?: "sm" | "md" | "lg" | "small" | "medium" | "large";
  showIcon?: boolean;
  /** @deprecated Use `variant: "outlined"`. Removed in 1.0. */
  bordered?: boolean;
  radius?: "none" | "sm" | "md" | "lg" | "xl" | "full";
  /** @deprecated Use `radius`. Removed in 1.0. */
  rounded?: "none" | "sm" | "md" | "lg" | "xl" | "full";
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
    | "key"
    | "text"
    | "description"
    | "action"
    | "onClose"
    | "className"
    | "classNames"
    | "rounded"
    | "bordered"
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

  const messages = Array.from(container.children) as HTMLElement[];
  if (messages.length >= maxCount) {
    // Remove oldest messages (from the bottom of the visual stack)
    const removeCount = messages.length - maxCount + 1;
    const messagesToRemove = position.includes("bottom")
      ? messages.slice(-removeCount) // Remove from end for bottom positions
      : messages.slice(0, removeCount); // Remove from start for top positions

    messagesToRemove.forEach((messageElement, index) => {
      try {
        const messageIdStr = messageElement.id.replace("message-", "");
        const messageId = parseInt(messageIdStr, 10);

        if (!isNaN(messageId)) {
          // Add a slight delay between removals for smoother animation
          setTimeout(() => {
            // Use the new dismissMessage approach
            const closeButton = messageElement.querySelector(
              'button[aria-label="Close message"]',
            ) as HTMLButtonElement;
            if (closeButton) {
              closeButton.click();
            } else {
              dismissMessage(messageId); // Fallback
            }
          }, index * 50);
        }
      } catch (error) {
        console.warn("Error parsing message ID for removal:", error);
      }
    });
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

      // Position-specific initial transform based on natural edge
      let initialTransform = "";
      switch (mergedConfig.position) {
        case "top-left":
        case "bottom-left":
          initialTransform = "translateX(-100%)"; // Start from left
          break;
        case "top-right":
        case "bottom-right":
          initialTransform = "translateX(100%)"; // Start from right
          break;
        case "top":
          initialTransform = "translateY(-100%)"; // Start from top
          break;
        case "bottom":
          initialTransform = "translateY(100%)"; // Start from bottom
          break;
        default:
          initialTransform = "translateX(100%)"; // Default to right
      }

      wrapper.style.cssText = `
        pointer-events: auto;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        transform: ${initialTransform};
        opacity: 0;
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

      // Clean dismissMessage function with proper cleanup
      let dismissed = false;
      const dismissMessage = () => {
        if (dismissed) return;
        dismissed = true;
        const stacked = isStacked(container);
        if (stacked) {
          wrapper.dataset.leaving = "true";
          layoutStack(container);
        }
        // Get the container and position to determine animation direction
        const position = container.id.replace("message-container-", "");

        // Simplified and ultra-smooth exit animation
        const messageElement = wrapper.querySelector("[data-message-element]") as HTMLElement;
        if (messageElement) {
          // Position-specific exit animations with consistent timing
          let exitTransform = "";
          switch (position) {
            case "top-left":
            case "bottom-left":
              exitTransform = "translateX(-100%) scale(0.95)";
              break;
            case "top-right":
            case "bottom-right":
              exitTransform = "translateX(100%) scale(0.95)";
              break;
            case "top":
              exitTransform = "translateY(-100%) scale(0.95)";
              break;
            case "bottom":
              exitTransform = "translateY(100%) scale(0.95)";
              break;
            default:
              exitTransform = "translateX(100%) scale(0.95)";
          }

          // Apply smooth exit animation
          messageElement.style.transition =
            "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1)";
          messageElement.style.transform = exitTransform;
          messageElement.style.opacity = "0";
        }

        // Capture positions for reflow before DOM changes
        const siblings = Array.from(container?.children || []) as HTMLElement[];
        const messagePositions = new Map();

        siblings.forEach((sibling) => {
          if (sibling !== wrapper) {
            const rect = sibling.getBoundingClientRect();
            messagePositions.set(sibling, { top: rect.top, left: rect.left });
          }
        });

        // Stacked messages share one grid cell: the rest just glide to
        // their new places while this one slides out
        if (stacked) return finish();

        // Smooth wrapper collapse
        wrapper.style.height = wrapper.offsetHeight + "px";
        wrapper.style.overflow = "hidden";
        wrapper.style.transition =
          "height 0.3s cubic-bezier(0.4, 0, 0.2, 1), margin 0.3s cubic-bezier(0.4, 0, 0.2, 1)";

        // Start collapse animation
        requestAnimationFrame(() => {
          wrapper.style.height = "0px";
          wrapper.style.marginBottom = "0px";

          // Animate remaining messages to new positions
          setTimeout(() => {
            siblings.forEach((sibling) => {
              if (sibling !== wrapper && messagePositions.has(sibling)) {
                const siblingMessage = sibling.querySelector(
                  "[data-message-element]",
                ) as HTMLElement;
                if (siblingMessage) {
                  const oldPosition = messagePositions.get(sibling);
                  const newRect = sibling.getBoundingClientRect();

                  const deltaY = oldPosition.top - newRect.top;
                  const deltaX = oldPosition.left - newRect.left;

                  // Only animate if there's movement
                  if (Math.abs(deltaY) > 1 || Math.abs(deltaX) > 1) {
                    siblingMessage.style.transform = `translateX(${deltaX}px) translateY(${deltaY}px)`;
                    siblingMessage.style.transition = "none";

                    // Force reflow then animate
                    void siblingMessage.offsetHeight;

                    siblingMessage.style.transition = "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)";
                    siblingMessage.style.transform = "translateX(0) translateY(0)";

                    // Clean up
                    setTimeout(() => {
                      siblingMessage.style.transition = "";
                      siblingMessage.style.transform = "";
                    }, 400);
                  }
                }
              }
            });
          }, 50);
        });

        finish();
      };

      // Clean up after the exit animation completes
      const finish = () =>
        setTimeout(() => {
          try {
            // Clean unmount of React component
            root.unmount();
            // Clean DOM removal
            if (wrapper.parentNode) {
              wrapper.parentNode.removeChild(wrapper);
            }
            if (isStacked(container)) layoutStack(container);
            // Remove from tracking
            activeMessages.delete(id);
            messageConfigs.delete(id);
            // Call user's onClose callback
            mergedConfig.onClose?.();
          } catch (error) {
            console.warn("Error cleaning up message:", error);
          }
        }, 400);

      const render = () =>
        root.render(
          <Message
            {...mergedConfig}
            type={mergedConfig.type ?? "info"}
            id={id}
            onClose={dismissMessage} // Direct dismissMessage call for immediate cleanup
          />,
        );

      // Track the message
      activeMessages.set(id, { root, wrapper, close: dismissMessage, render });
      render();

      // Simplified smooth entry animation
      requestAnimationFrame(() => {
        // Capture positions before adding new message
        const existingMessages = Array.from(container.children).filter(
          (child) => child !== wrapper,
        ) as HTMLElement[];
        const messagePositions = new Map();

        existingMessages.forEach((msg) => {
          const rect = msg.getBoundingClientRect();
          messagePositions.set(msg, { top: rect.top, left: rect.left });
        });

        // Show the new message
        wrapper.style.opacity = "1";
        wrapper.style.transform = "translateX(0) translateY(0)";
        if (isStacked(container)) {
          layoutStack(container);
          return;
        }

        // Animate existing messages to new positions
        requestAnimationFrame(() => {
          existingMessages.forEach((msg) => {
            if (messagePositions.has(msg)) {
              const messageElement = msg.querySelector("[data-message-element]") as HTMLElement;
              if (messageElement) {
                const oldPosition = messagePositions.get(msg);
                const newRect = msg.getBoundingClientRect();

                const deltaY = oldPosition.top - newRect.top;
                const deltaX = oldPosition.left - newRect.left;

                // Only animate if there's actual movement
                if (Math.abs(deltaY) > 1 || Math.abs(deltaX) > 1) {
                  messageElement.style.transform = `translateX(${deltaX}px) translateY(${deltaY}px)`;
                  messageElement.style.transition = "none";

                  // Force reflow
                  void messageElement.offsetHeight;

                  messageElement.style.transition = "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)";
                  messageElement.style.transform = "translateX(0) translateY(0)";

                  // Clean up
                  setTimeout(() => {
                    messageElement.style.transition = "";
                    messageElement.style.transform = "";
                  }, 400);
                }
              }
            }
          });
        });
      });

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
