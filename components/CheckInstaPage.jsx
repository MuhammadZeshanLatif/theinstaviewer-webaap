import HomeViewerWrapper from "@/components/HomeViewerWrapper";
import PageHtml from "@/components/PageHtml";
import { getNewDesignHtml } from "@/components/newDesignHtml";
import s from "./CheckInstaPage.module.css";

export default function CheckInstaPage() {
  return (
    <div className={s.page}>
      <PageHtml html={getNewDesignHtml(s)} />
      <HomeViewerWrapper />
    </div>
  );
}
