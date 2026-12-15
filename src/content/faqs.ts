// Shared by the visible FAQ and its structured data.
export interface FaqItem {
    id: string;
    topic: 'access' | 'ai' | 'data';
    question: string;
    answer: string;
    guide: { href: string; label: string };
}

export const FAQ_ITEMS: readonly FaqItem[] = [
    {
        id: 'what-is-azemax-studio',
        topic: 'access',
        question: 'What is Azemax Studio?',
        answer: 'Studio is a browser-based AI code editor. You can edit project files, use AI assistance, and run supported code in one workspace.',
        guide: { href: '/features', label: 'Explore Studio features' },
    },
    {
        id: 'install',
        topic: 'access',
        question: 'Do I need to install anything?',
        answer: 'Studio runs in a current desktop browser such as Chrome, Firefox, Safari, or Edge. Use a signed-in account with an internet connection.',
        guide: { href: '/docs#quick-start', label: 'Follow the quickstart' },
    },
    {
        id: 'api-key',
        topic: 'ai',
        question: 'Do I need my own AI API key?',
        answer: 'You can use Azemax Default without an API key. Bring Your Own Key is optional and routes requests through your provider account.',
        guide: { href: '/docs#providers', label: 'Configure an AI provider' },
    },
    {
        id: 'providers',
        topic: 'ai',
        question: 'Which AI providers and models can I use?',
        answer: 'Bring Your Own Key supports OpenAI, Anthropic, Google Gemini, OpenRouter, Groq, NVIDIA NIM, and compatible HTTPS endpoints. Each provider controls which models are available.',
        guide: { href: '/docs#providers', label: 'See the provider list' },
    },
    {
        id: 'key-storage',
        topic: 'data',
        question: 'Where are my provider API keys stored?',
        answer: 'Keys stay in the current tab by default. “Remember on this device” stores an encrypted key in the browser and requires your passphrase to unlock it. BYOK requests go directly from your browser to the selected provider.',
        guide: { href: '/docs#providers', label: 'Read about keys and storage' },
    },
    {
        id: 'agent-edits',
        topic: 'ai',
        question: 'Does the AI agent change my files automatically?',
        answer: 'Agent and Edit modes can create, modify, rename, and delete files. Review the affected files and test the changes. Keep backups of important work.',
        guide: { href: '/docs#assistant', label: 'Learn how assistant modes work' },
    },
    {
        id: 'custom-endpoint',
        topic: 'ai',
        question: 'Can I connect a self-hosted or custom model endpoint?',
        answer: 'Use Custom OpenAI-Compatible with an HTTPS base URL and a model ID. Agent tools require tool calling support from the endpoint.',
        guide: { href: '/docs#providers', label: 'Set up a compatible endpoint' },
    },
    {
        id: 'languages',
        topic: 'ai',
        question: 'Which languages can I run in the hosted workspace?',
        answer: 'The hosted sandbox supports languages including Python, JavaScript, TypeScript, C, C++, and Java. The Run action sends the active file to the sandbox.',
        guide: { href: '/docs#execution', label: 'See all languages and execution limits' },
    },
    {
        id: 'privacy',
        topic: 'data',
        question: 'Does my code leave my device?',
        answer: 'Signed-in projects sync through Firebase. AI prompts and included context go to your selected BYOK provider or the Azemax backend in default mode. Code sent through Run goes to the hosted sandbox.',
        guide: { href: '/privacy', label: 'Read the Studio Privacy Policy' },
    },
    {
        id: 'free',
        topic: 'access',
        question: 'Is Azemax Studio free?',
        answer: 'The hosted public beta is currently free. If you use your own key, your AI provider bills your account under its terms.',
        guide: { href: '/docs#providers', label: 'Understand provider modes' },
    },
    {
        id: 'offline',
        topic: 'access',
        question: 'Can I use Azemax Studio offline?',
        answer: 'Studio needs an internet connection for sign-in, workspace sync, AI requests, and hosted runs.',
        guide: { href: '/docs#troubleshooting', label: 'Troubleshoot access' },
    },
    {
        id: 'delete-data',
        topic: 'data',
        question: 'How do I delete my account or my data?',
        answer: 'You can delete projects and conversations in the workspace. For account and server-side data deletion, email contact@azemax.com from the address associated with your account.',
        guide: { href: '/privacy', label: 'Read the data deletion policy' },
    },
];
