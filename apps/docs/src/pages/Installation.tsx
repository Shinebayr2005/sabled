import { CodeBlock, Section } from "../components/DocComponents";

const Installation = () => {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Installation</h1>
        <p className="text-xl text-gray-600">Get started with Sabled in your React project.</p>
      </div>

      <Section title="Requirements">
        <ul className="list-disc list-inside space-y-2 text-gray-600">
          <li>React 18.0.0 or higher</li>
          <li>React DOM 18.0.0 or higher</li>
        </ul>
      </Section>

      <Section title="Install via npm">
        <CodeBlock code="npm install sabled" language="bash" />
      </Section>

      <Section title="Install via yarn">
        <CodeBlock code="yarn add sabled" language="bash" />
      </Section>

      <Section title="Install via pnpm">
        <CodeBlock code="pnpm add sabled" language="bash" />
      </Section>

      <Section title="Usage">
        <p className="text-gray-600 mb-4">
          Import and use components directly. No providers or setup required!
        </p>
        <CodeBlock
          code={`import { Button, Input, Card, Message, Confirm } from 'sabled';

function App() {
  return (
    <div>
      <Button color="primary" variant="solid">
        Click me
      </Button>
      
      <Input 
        label="Email" 
        placeholder="Enter your email" 
      />
      
      <Card variant="bordered">
        <p>Card content here</p>
      </Card>
    </div>
  );
}`}
        />
      </Section>

      <Section title="No CSS Import Needed">
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-800">
            <strong>✨ Zero CSS Configuration!</strong> Sabled automatically includes all necessary
            styles. Just import the components and they work out of the box.
          </p>
        </div>
      </Section>

      <Section title="Server rendering (Next.js)">
        <p className="text-gray-600 mb-4">
          Components work in the App Router as they are (every module is marked{" "}
          <code>"use client"</code>). Styles are injected in the browser, so the server HTML arrives
          unstyled for a moment. To put the styles in the server HTML, import the static stylesheet
          once in your root layout; sabled then skips its runtime injection.
        </p>
        <CodeBlock
          code={`// app/layout.tsx
import "sabled/styles.css";`}
        />
      </Section>

      <Section title="TypeScript Support">
        <p className="text-gray-600 mb-4">
          Sabled is built with TypeScript and provides full type definitions out of the box. You'll
          get complete IntelliSense and type checking automatically.
        </p>
        <CodeBlock
          code={`import { Button, type ButtonProps, type ButtonVariant } from 'sabled';

// Full type safety
const variant: ButtonVariant = 'solid';

const MyButton: React.FC<Partial<ButtonProps>> = (props) => {
  return <Button variant={variant} {...props} />;
};`}
        />
      </Section>

      <Section title="Tailwind CSS Integration">
        <p className="text-gray-600 mb-4">
          Sabled components are built with Tailwind CSS and work seamlessly alongside your existing
          Tailwind setup. You can extend component styles using the{" "}
          <code className="px-1.5 py-0.5 bg-gray-100 rounded text-sm">className</code> prop.
        </p>
        <CodeBlock
          code={`// Extend with your own Tailwind classes
<Button 
  color="primary"
  className="shadow-xl hover:shadow-2xl"
>
  Custom Styled Button
</Button>`}
        />
      </Section>
    </div>
  );
};

export default Installation;
