import { CodeBlock, Section } from "../components/DocComponents";

const Introduction = () => {
  return (
    <div>
      {/* Page hero */}
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-600 border border-indigo-100 mb-4">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
              clipRule="evenodd"
            />
          </svg>
          React Component Library
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-3 tracking-tight">Welcome to Sabled</h1>
        <p className="text-lg text-gray-500 leading-relaxed max-w-2xl">
          A modern React component library designed for practical, accessible, and beautiful user
          interfaces — with zero configuration required.
        </p>
      </div>

      <Section title="✨ Features">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            {
              icon: "🎯",
              title: "15+ Components",
              desc: "Production-ready including Confirm dialogs and Message notifications",
            },
            {
              icon: "🚀",
              title: "Zero Setup",
              desc: "No providers, context, or configuration needed — just import and use",
            },
            {
              icon: "🪄",
              title: "No CSS Import",
              desc: "Styles are automatically included; just use the components",
            },
            {
              icon: "💬",
              title: "Imperative APIs",
              desc: "Call confirm() and message() directly from anywhere in your code",
            },
            {
              icon: "🎨",
              title: "Modern Design",
              desc: "Clean, cohesive components with a focus on usability",
            },
            {
              icon: "⚡",
              title: "Tree-shakeable",
              desc: "Ship only what you import — `{ Button }` alone is about 5 kB with its styles",
            },
            {
              icon: "🔧",
              title: "Customizable",
              desc: "Multiple variants, colors, and sizes for every component",
            },
            {
              icon: "💪",
              title: "TypeScript",
              desc: "Full type safety and IntelliSense support out of the box",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="flex items-start gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:border-indigo-200 hover:shadow-sm transition-all"
            >
              <span className="text-xl shrink-0">{feature.icon}</span>
              <div>
                <h3 className="font-semibold text-gray-900 text-sm">{feature.title}</h3>
                <p className="text-sm text-gray-500 mt-0.5 leading-relaxed">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Quick Example">
        <p className="text-gray-500 text-sm mb-4">
          Here's a quick example showing how easy it is to use Sabled components:
        </p>
        <CodeBlock
          code={`import { Button, message, confirm, Card } from 'sabled';

function App() {
  const handleDelete = () => {
    confirm({
      title: 'Delete Item',
      content: 'Are you sure you want to delete this item?',
      type: 'danger',
      onConfirm: () => {
        message.success('Item deleted successfully!');
      },
    });
  };

  return (
    <Card variant="bordered" size="lg">
      <h2>User Management</h2>
      <Button color="danger" onClick={handleDelete}>
        Delete Item
      </Button>
    </Card>
  );
}`}
        />
      </Section>

      <Section title="Design Principles">
        <div className="space-y-3">
          <div className="p-4 border-l-4 border-indigo-500 bg-indigo-50/60 rounded-r-xl">
            <h3 className="font-semibold text-gray-900 text-sm mb-1">Developer Experience First</h3>
            <p className="text-gray-600 text-sm">
              Every API is designed to be intuitive and require minimal boilerplate. You shouldn't
              need to read extensive documentation to use basic features.
            </p>
          </div>
          <div className="p-4 border-l-4 border-emerald-500 bg-emerald-50/60 rounded-r-xl">
            <h3 className="font-semibold text-gray-900 text-sm mb-1">Sensible Defaults</h3>
            <p className="text-gray-600 text-sm">
              Components work great out of the box with carefully chosen defaults, while remaining
              fully customizable when needed.
            </p>
          </div>
          <div className="p-4 border-l-4 border-violet-500 bg-violet-50/60 rounded-r-xl">
            <h3 className="font-semibold text-gray-900 text-sm mb-1">Consistency</h3>
            <p className="text-gray-600 text-sm">
              All components share common prop patterns for variants, colors, and sizes, making it
              easy to learn and use new components.
            </p>
          </div>
        </div>
      </Section>

      <div className="mt-8 p-6 bg-linear-to-br from-indigo-500 to-violet-600 rounded-2xl text-white shadow-lg shadow-indigo-500/20">
        <h3 className="text-lg font-bold mb-1">Ready to get started?</h3>
        <p className="text-indigo-100 text-sm mb-4">
          Install Sabled and start building beautiful UIs in minutes.
        </p>
        <code className="inline-block px-4 py-2 bg-white/15 border border-white/20 rounded-lg font-mono text-sm backdrop-blur-sm">
          npm install sabled
        </code>
      </div>
    </div>
  );
};

export default Introduction;
