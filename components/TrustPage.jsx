import s from "./TrustPage.module.css";

const icons = ["fa-compass", "fa-shield-halved", "fa-scale-balanced", "fa-circle-info", "fa-cookie-bite", "fa-server", "fa-user-check", "fa-envelope"];

export default function TrustPage({ content, contact = false, schema }) {
  const items = contact ? content.topics : content.sections;
  return (
    <main className={s.page} id="main-content">
      {schema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
      ) : null}
      <header className={s.hero}>
        <span className={s.eyebrow}>{content.eyebrow}</span>
        <h1>{content.title}</h1>
        <p>{content.intro}</p>
        {content.updated ? <span className={s.updated}>{content.updated}</span> : null}
      </header>
      {contact ? (
        <section className={s.contact}>
          <strong>{content.emailLabel}</strong><br />
          <a href="mailto:support@theinstaviewer.com">support@theinstaviewer.com</a>
          <p><strong>{content.responseLabel}:</strong> {content.response}</p>
        </section>
      ) : null}
      <section className={s.grid}>
        {items.map(([heading, body], index) => (
          <article className={s.card} key={heading}>
            <div className={s.icon} aria-hidden="true"><i className={`fas ${icons[index % icons.length]}`} /></div>
            <h2>{heading}</h2>
            <p>{body}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
