export default function HomeSeoPage({ content }) {
  return (
    <>
      <section className="hero-section py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-9 text-center">
              <h1 className="hero-title">{content.hero.title}</h1>
              <p className="lead mt-3">{content.hero.copy}</p>
              <div className="search-container mt-4 mx-auto" style={{ maxWidth: 760 }}>
                <div className="input-group input-group-lg">
                  <span className="input-group-text"><i className="fab fa-instagram" aria-hidden="true" /></span>
                  <label className="visually-hidden" htmlFor="usernameInput">{content.hero.placeholder}</label>
                  <input id="usernameInput" data-react-viewer="true" type="text" className="form-control" placeholder={content.hero.placeholder} autoComplete="off" />
                  <button id="searchBtn" className="btn btn-primary" type="button">
                    <i className="fas fa-search me-2" aria-hidden="true" />{content.hero.button}
                  </button>
                </div>
                <p className="form-text text-muted mt-3"><i className="fas fa-shield-alt me-1" aria-hidden="true" />{content.hero.note}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="resultsSection" hidden aria-live="polite" />

      <section className="content-section py-5">
        <div className="container" style={{ maxWidth: 960 }}>
          <h2 className="section-title text-center">{content.answer.heading}</h2>
          {content.answer.paragraphs.map((p) => <p className="lead fs-6" key={p}>{p}</p>)}
        </div>
      </section>

      <section className="how-to-section py-5 bg-light">
        <div className="container">
          <h2 className="section-title text-center mb-5">{content.howHeading}</h2>
          <ol className="row g-4 list-unstyled">
            {content.steps.map(([title, text], index) => (
              <li className="col-md-4" key={title}>
                <article className="card h-100 border-0 shadow-sm p-4">
                  <span className="badge bg-primary rounded-pill align-self-start mb-3">{index + 1}</span>
                  <h3 className="h5">{title}</h3>
                  <p className="mb-0">{text}</p>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="content-section py-5">
        <div className="container">
          <h2 className="section-title text-center mb-5">{content.featuresHeading}</h2>
          <div className="row g-4">
            {content.features.map(([title, text]) => (
              <div className="col-md-6 col-lg-4" key={title}>
                <article className="card h-100 border-0 shadow-sm p-4">
                  <h3 className="h5">{title}</h3>
                  <p className="mb-0">{text}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {[content.privacy, content.responsible].map((section, index) => (
        <section className={`content-section py-5${index === 0 ? " bg-light" : ""}`} key={section.heading}>
          <div className="container" style={{ maxWidth: 960 }}>
            <h2 className="section-title text-center">{section.heading}</h2>
            {section.paragraphs.map((p) => <p key={p}>{p}</p>)}
          </div>
        </section>
      ))}

      <section className="faq-section py-5 bg-light">
        <div className="container" style={{ maxWidth: 960 }}>
          <h2 className="section-title text-center mb-5">{content.faqHeading}</h2>
          <div className="row g-4">
            {content.faqs.map(([question, answer]) => (
              <div className="col-md-6" key={question}>
                <article className="card h-100 border-0 shadow-sm p-4">
                  <h3 className="h5">{question}</h3>
                  <p className="mb-0">{answer}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section py-5 bg-primary text-white text-center">
        <div className="container">
          <h2>{content.cta[0]}</h2>
          <p className="lead">{content.cta[1]}</p>
          <a href="#usernameInput" className="btn btn-light btn-lg">{content.hero.button}</a>
        </div>
      </section>
    </>
  );
}
