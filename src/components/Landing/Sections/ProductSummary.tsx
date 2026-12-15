import { ArrowRight } from 'lucide-react';
import { Hero } from '../Hero/Hero';

const workflow = [
  { title: 'Open a project', detail: 'Sign in and create a project or reopen one from your account.', label: 'Quickstart', href: '/docs#quick-start' },
  { title: 'Edit with context', detail: 'Write in Monaco and let the assistant work with the files in your project.', label: 'Assistant guide', href: '/docs#assistant' },
  { title: 'Run the file', detail: 'Send the active file to the hosted sandbox and check its output.', label: 'Execution guide', href: '/docs#execution' },
  { title: 'Review the changes', detail: 'Inspect edits suggested or applied by the assistant, then run the result.', label: 'Review AI changes', href: '/docs#assistant' },
] as const;

export function ProductSummary({ onEnterWorkspace }: { onEnterWorkspace: () => void }) {
  return (
    <>
      <Hero onEnterWorkspace={onEnterWorkspace} />
      <section id="overview" aria-labelledby="product-overview-title" className="az-public-width az-home-workflow">
        <header>
          <h2 id="product-overview-title">From project to run.</h2>
          <a href="/features" className="az-public-inline-link">Explore features <ArrowRight size={15} aria-hidden="true" /></a>
        </header>
        <ol>
          {workflow.map(({ title, detail, href, label }, index) => (
            <li key={title}>
              <span className="az-workflow-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3>{title}</h3>
                <p>{detail}</p>
              </div>
              <a href={href} className="az-public-inline-link">{label} <ArrowRight size={15} aria-hidden="true" /></a>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
