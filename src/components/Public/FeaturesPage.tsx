import { WorkspacePreview } from './WorkspacePreview';
import { ArticleSection, PageHero, TextLink } from './Article';
import { PublicShell, usePublicPageScroll } from './PublicShell';

export function FeaturesPage() {
    usePublicPageScroll();

    return (
        <PublicShell path="/features" breadcrumb="Features">
            <PageHero
                title="Edit, ask, and run in one workspace"
                intro={<p>Azemax Studio brings a code editor, an AI assistant, and hosted execution into your browser. <TextLink href="/app">Open Studio</TextLink> or <TextLink href="/docs#quick-start">follow the quickstart</TextLink>.</p>}
                meta="Public beta · Desktop browser · Account required"
            />

            <section className="az-feature-group az-feature-showcase" aria-labelledby="workspace-group">
                <h2 id="workspace-group">Inside the workspace</h2>
                <WorkspacePreview />
                <div className="az-feature-layout az-feature-capabilities">
                    <ArticleSection headingLevel={3} id="workspace" title="Edit project files">
                        <p>Open files from the explorer and switch between tabs in the Monaco editor. Use the output and diagnostics panels to see what happened after a run.</p>
                        <TextLink href="/docs#workspace">Explore the workspace</TextLink>
                    </ArticleSection>
                    <ArticleSection headingLevel={3} id="agent" title="Ask questions or request changes">
                        <p>Ask explains code. Edit and Agent can make live edits across project files, including creating, renaming, and deleting files. Review the affected files and test the result.</p>
                        <TextLink href="/docs#assistant">Use the assistant</TextLink>
                    </ArticleSection>
                    <ArticleSection headingLevel={3} id="execution" title="Run the active file">
                        <p>Run sends a supported file to Wandbox and shows output, errors, and exit status in Studio. Local development can attach a shell. The hosted public beta does not expose that shell.</p>
                        <TextLink href="/docs#execution">See supported languages and run limits</TextLink>
                    </ArticleSection>
                </div>
            </section>
            <section className="az-feature-group az-feature-settings" aria-labelledby="providers-group">
                <h2 id="providers-group">Context and configuration</h2>
                <div className="az-feature-layout">
                    <ArticleSection headingLevel={3} id="providers" title="Choose how to connect to AI">
                        <p>Start with Azemax Default or supply your own key for a supported provider. You can also connect an HTTPS endpoint that implements the OpenAI-compatible API.</p>
                        <TextLink href="/docs#providers">See providers and setup steps</TextLink>
                    </ArticleSection>
                    <ArticleSection headingLevel={3} id="context" title="Work with project context">
                        <p>The assistant can use selected code, open files, and workspace tools. Name relevant paths when you want it to focus on particular files or folders.</p>
                        <TextLink href="/docs#assistant">See how context is used</TextLink>
                    </ArticleSection>
                    <ArticleSection headingLevel={3} id="sync" title="Reopen projects from your account">
                        <p>Projects, settings, and conversations sync to your signed-in account. Sign in with Google or verify the address associated with your email and password account.</p>
                        <TextLink href="/docs#saving">Read about saving and sync</TextLink>
                    </ArticleSection>
                </div>
            </section>
            <section className="az-feature-group" aria-labelledby="security-group">
                <h2 id="security-group">Data and beta limits</h2>
                <div className="az-feature-layout">
                    <ArticleSection headingLevel={3} id="security" title="See where data goes">
                        <p>BYOK requests go to the provider you select. Azemax Default uses the Azemax backend. Keys stay in the current tab unless you opt in to encrypted browser storage.</p>
                        <TextLink href="/privacy">Read the Studio Privacy Policy</TextLink>
                    </ArticleSection>
                    <ArticleSection headingLevel={3} id="limits" title="Public beta limits">
                        <p>Studio requires an internet connection. Hosted execution is scoped to supported files. Review AI changes before relying on them and keep backups of important work.</p>
                        <TextLink href="/faq">Get answers about access and limits</TextLink>
                    </ArticleSection>
                </div>
            </section>
            <nav aria-label="Get started" className="az-feature-next">
                <a href="/app" className="az-public-button az-public-button-primary">Open Studio</a>
                <a href="/docs#quick-start" className="az-public-button az-public-button-secondary">Quickstart</a>
            </nav>
        </PublicShell>
    );
}
