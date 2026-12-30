import { Link } from "react-router-dom";
import ComplaintForm from "../components/ComplaintForm.jsx";
import { UiIcon } from "../components/UiIcon.jsx";

export default function ComplaintPage({ t }) {
  return (
    <main className="complaint-page">
      <section className="complaint-section container">
        <p className="complaint-back">
          <Link to="/"><UiIcon name="back" />{t.backToHome}</Link>
        </p>
        <div className="complaint-hero">
          <span className="info-emblem"><UiIcon name="message" /></span>
          <div><h1 className="complaint-page-title">{t.complaintTitle}</h1>
          <p className="complaint-page-lead">{t.complaintLead}</p></div>
        </div>
        <ComplaintForm t={t} />
      </section>
    </main>
  );
}
