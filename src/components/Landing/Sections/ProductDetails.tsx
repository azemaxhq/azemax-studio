import { ArrowRight, Braces, FileCode2, MessageSquareText } from 'lucide-react';
import { CodeBlock } from '../../Public/Article';
import './ProductDetails.css';

const assistantModes = [
    { name: 'Ask', icon: MessageSquareText, description: 'Get an explanation of a file or an unfamiliar function before you edit it.' },
    { name: 'Edit', icon: FileCode2, description: 'Apply a specific change to the file or selection you’re working on.' },
    { name: 'Agent', icon: Braces, description: 'Ask Studio to inspect the workspace and carry out a change across files.' },
] as const;

export function ProductDetails() {
    return (
        <div className="az-home-product">
            <section className="az-public-width az-home-product-section" aria-labelledby="home-assistant-title">
                <div className="az-home-product-intro">
                    <h2 id="home-assistant-title">Choose how the AI helps.</h2>
                    <p>Start with a question, make a focused edit, or ask the agent to work across files. Edit and Agent can write to your project, so review their changes before relying on them.</p>
                    <a className="az-public-inline-link" href="/docs#assistant">Compare assistant modes <ArrowRight size={15} aria-hidden="true" /></a>
                </div>

                <dl className="az-home-mode-list">
                    {assistantModes.map(({ name, icon: Icon, description }) => (
                        <div key={name}>
                            <dt><Icon size={19} aria-hidden="true" />{name}</dt>
                            <dd>{description}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            <section className="az-home-run" aria-labelledby="home-run-title">
                <div className="az-public-width az-home-product-section">
                    <div className="az-home-product-intro">
                        <h2 id="home-run-title">Run a file and see what happened.</h2>
                        <p>Create <code>hello.js</code>, open it in the editor, and select <strong>Run</strong>. Studio sends the active file to a hosted sandbox and shows output, errors, and exit status alongside your work.</p>
                        <a className="az-public-inline-link" href="/docs#execution">See supported languages and limits <ArrowRight size={15} aria-hidden="true" /></a>
                    </div>

                    <div className="az-home-run-example">
                        <CodeBlock label="hello.js">
                            <span className="az-home-code-keyword">const</span>{' steps = ["edit", "run", "review"];\n\n'}
                            <span className="az-home-code-keyword">for</span>{' (const step of steps) {\n  '}
                            <span className="az-home-code-call">console.log</span>{'(step);\n}'}
                        </CodeBlock>
                        <p>Expected output <samp>edit, run, review</samp>, one per line.</p>
                    </div>
                </div>
            </section>

            <section className="az-public-width az-home-product-start" aria-labelledby="home-start-title">
                <div className="az-home-product-intro">
                    <h2 id="home-start-title">Start with a project.</h2>
                    <p>Sign in from a desktop browser to create your first project, or follow the quickstart for setup, AI provider options, and your first run.</p>
                </div>
                <div className="az-home-product-actions">
                    <a href="/app" className="az-public-button az-public-button-primary">Open Studio <ArrowRight size={15} aria-hidden="true" /></a>
                    <a href="/docs#quick-start" className="az-public-button az-public-button-secondary">Quickstart</a>
                </div>
            </section>
        </div>
    );
}
