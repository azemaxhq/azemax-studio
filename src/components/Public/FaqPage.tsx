import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { PageHero, TextLink } from './Article';
import { PublicShell, usePublicPageScroll } from './PublicShell';
import { FAQ_ITEMS } from '../../content/faqs';

const topics = [
    { key: 'access', label: 'Getting started' },
    { key: 'ai', label: 'AI and execution' },
    { key: 'data', label: 'Privacy and data' },
] as const;

export function FaqPage() {
    usePublicPageScroll();

    return (
        <PublicShell path="/faq" breadcrumb="FAQ">
            <PageHero
                title="Studio FAQ"
                intro={<p>Find answers about using the hosted beta, from browser access and AI providers to execution and account data.</p>}
            />

            <nav aria-label="FAQ topics" className="az-faq-topics">
                {topics.map(({ key, label }) => <a key={key} href={`#faq-${key}`}>{label}</a>)}
            </nav>

            {topics.map(({ key, label }) => (
                <section id={`faq-${key}`} aria-labelledby={`faq-${key}-title`} className="az-faq-group" key={key}>
                    <h2 id={`faq-${key}-title`}>{label}</h2>
                    <div className="az-faq-list">
                        {FAQ_ITEMS.filter((item) => item.topic === key).map((item) => (
                            <details key={item.id} id={item.id} className="az-faq-item">
                                <summary>
                                    <h3>{item.question}</h3>
                                    <ChevronDown size={18} aria-hidden="true" />
                                </summary>
                                <div className="az-faq-answer space-y-2">
                                    <p>{item.answer}</p>
                                    <p><TextLink href={item.guide.href}>{item.guide.label}</TextLink></p>
                                </div>
                            </details>
                        ))}
                    </div>
                </section>
            ))}

            <aside className="az-faq-support">
                <h2>Need help with something else?</h2>
                <a href="https://www.azemax.com/contact" className="az-public-inline-link">Contact support <ArrowUpRight size={15} aria-hidden="true" /></a>
            </aside>
        </PublicShell>
    );
}
