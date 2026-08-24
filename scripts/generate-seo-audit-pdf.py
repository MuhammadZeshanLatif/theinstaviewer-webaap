from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output" / "TheInstaViewer-SEO-Audit-2026-08-24.pdf"
OUT.parent.mkdir(exist_ok=True)

navy = colors.HexColor("#111827")
purple = colors.HexColor("#6D28D9")
light = colors.HexColor("#F5F3FF")
green = colors.HexColor("#047857")
red = colors.HexColor("#B91C1C")
muted = colors.HexColor("#4B5563")

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="CoverTitle", parent=styles["Title"], fontName="Helvetica-Bold", fontSize=27, leading=32, textColor=navy, alignment=TA_CENTER, spaceAfter=12))
styles.add(ParagraphStyle(name="CoverSub", parent=styles["Normal"], fontSize=12, leading=18, textColor=muted, alignment=TA_CENTER))
styles.add(ParagraphStyle(name="H1x", parent=styles["Heading1"], fontName="Helvetica-Bold", fontSize=18, leading=22, textColor=navy, spaceBefore=8, spaceAfter=9))
styles.add(ParagraphStyle(name="H2x", parent=styles["Heading2"], fontName="Helvetica-Bold", fontSize=12.5, leading=16, textColor=purple, spaceBefore=8, spaceAfter=5))
styles.add(ParagraphStyle(name="Bodyx", parent=styles["BodyText"], fontSize=8.8, leading=12.4, textColor=navy, spaceAfter=5))
styles.add(ParagraphStyle(name="Small", parent=styles["BodyText"], fontSize=7.6, leading=10, textColor=muted))
styles.add(ParagraphStyle(name="KPI", parent=styles["BodyText"], fontName="Helvetica-Bold", fontSize=16, leading=19, textColor=purple, alignment=TA_CENTER))

def P(text, style="Bodyx"):
    return Paragraph(text, styles[style])

def bullet(text):
    return Paragraph("• " + text, styles["Bodyx"])

def page_number(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor("#E5E7EB"))
    canvas.line(18*mm, 14*mm, 192*mm, 14*mm)
    canvas.setFont("Helvetica", 7.5)
    canvas.setFillColor(muted)
    canvas.drawString(18*mm, 9*mm, "TheInstaViewer — SEO & Crawler Audit")
    canvas.drawRightString(192*mm, 9*mm, f"Page {doc.page}")
    canvas.restoreState()

doc = SimpleDocTemplate(str(OUT), pagesize=A4, rightMargin=18*mm, leftMargin=18*mm, topMargin=17*mm, bottomMargin=19*mm, title="TheInstaViewer SEO Audit", author="Codex")
story = [Spacer(1, 34*mm), P("TheInstaViewer", "CoverTitle"), P("SEO, Crawler & Organic Recovery Audit", "CoverTitle"), Spacer(1, 6*mm), P("Google Search Console + Screaming Frog + SEMrush", "CoverSub"), Spacer(1, 22*mm)]

kpis = [[P("-44%", "KPI"), P("-35%", "KPI"), P("426 → 86", "KPI")], [P("Clicks", "Small"), P("Impressions", "Small"), P("Generated app pages", "Small")]]
t = Table(kpis, colWidths=[56*mm]*3, rowHeights=[16*mm, 8*mm])
t.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,-1),light),("BOX",(0,0),(-1,-1),0.6,colors.HexColor("#DDD6FE")),("INNERGRID",(0,0),(-1,-1),0.4,colors.HexColor("#DDD6FE")),("VALIGN",(0,0),(-1,-1),"MIDDLE"),("ALIGN",(0,0),(-1,-1),"CENTER")]))
story += [t, Spacer(1, 18*mm), P("Audit date: 24 August 2026", "CoverSub"), P("Property: https://theinstaviewer.com/", "CoverSub"), PageBreak()]

story += [P("Executive summary", "H1x"), P("Organic performance dropped sharply in the latest three-month comparison. The main losses are concentrated on Turkish, English and Italian home pages and the terms <b>anonyig</b>, <b>instaviewer</b> and <b>instagram viewer</b>. The implementation removes the largest crawl-bloat source, fixes legacy broken links, improves renderability, adds sitemap hreflang signals and introduces repeatable link validation. Turkish Anony IG targeting is preserved."), P("Performance snapshot", "H2x")]

perf = [["Metric","Latest 3 months","Previous","Change"],["Clicks","16,308","29.3K","-44%"],["Impressions","2.251M","3.45M","-35%"],["CTR","0.7%","0.9%","-0.2 pp"],["Average position","8.9","7.4","-1.5"]]
t=Table(perf,colWidths=[43*mm,42*mm,42*mm,35*mm],repeatRows=1)
t.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),purple),("TEXTCOLOR",(0,0),(-1,0),colors.white),("FONTNAME",(0,0),(-1,0),"Helvetica-Bold"),("GRID",(0,0),(-1,-1),0.4,colors.HexColor("#D1D5DB")),("ROWBACKGROUNDS",(0,1),(-1,-1),[colors.white,colors.HexColor("#F9FAFB")]),("FONTSIZE",(0,0),(-1,-1),8.5),("VALIGN",(0,0),(-1,-1),"MIDDLE"),("TOPPADDING",(0,0),(-1,-1),5),("BOTTOMPADDING",(0,0),(-1,-1),5)]))
story += [t, Spacer(1,4*mm), P("Largest query losses", "H2x"), bullet("anonyig: -4,150 clicks and -439,932 impressions"), bullet("instaviewer: -4,018 clicks and -138,956 impressions"), P("Largest page losses", "H2x"), bullet("/tr/: -5,203 clicks; /: -3,727; /it/: -1,623"), bullet("/de/: -872; /pt-BR/: -557; /ko/: -404; /es/: -400"), PageBreak()]

story += [P("Crawler and indexation diagnosis", "H1x"), P("Screaming Frog", "H2x"), bullet("13 internal 4xx responses, 8 noindex URLs, 235 robots-blocked resources, 10 duplicate titles, 22 long titles and 38 low-content pages."), bullet("Application assets were blocked even though search engines need them to render the site. HTML fragments under /components/ should remain blocked."), P("Google index coverage", "H2x")]
coverage=[["Group","URLs"],["Indexed","91"],["Page redirects","180"],["Alternate / proper canonical","61"],["Not found (404)","57"],["Noindex","28"],["Crawled, not indexed","29"],["Google chose another canonical","10"]]
t=Table(coverage,colWidths=[118*mm,36*mm],repeatRows=1)
t.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),navy),("TEXTCOLOR",(0,0),(-1,0),colors.white),("FONTNAME",(0,0),(-1,0),"Helvetica-Bold"),("GRID",(0,0),(-1,-1),0.4,colors.HexColor("#D1D5DB")),("ROWBACKGROUNDS",(0,1),(-1,-1),[colors.white,colors.HexColor("#F9FAFB")]),("FONTSIZE",(0,0),(-1,-1),8.5),("TOPPADDING",(0,0),(-1,-1),5),("BOTTOMPADDING",(0,0),(-1,-1),5)]))
story += [t, Spacer(1,4*mm), P("SEMrush link profile", "H2x"), bullet("Authority Score 31; 198 referring domains; 503 backlinks; estimated organic traffic 9.4K (-61%)."), bullet("Only 23% of links are follow. 139 referring domains have Authority Score 0-10 and 30 domains use .xyz, indicating a weak/spam-heavy profile."), bullet("Strong competitors: storynavigation.com, pvstory.com, instasupersave.com, instastoriesviewer.com, instasaved.net, viewsocials.com and instastoryviewer.io."), P("Ahrefs was not available in the exposed browser session, so this report does not invent Ahrefs metrics.", "Small"), PageBreak()]

story += [P("High-impression, low-click opportunities", "H1x"), P("GSC regex: (instagram|insta|story|stories|viewer|anon|hikaye|reels|highlight|profil). Rows below had one click in the selected three-month range."),]
kw=[["Market","Query","Impressions","Target"],["TR","anonim story izle","4,565","/tr/"],["TR","instagram story bakma","1,084","/tr/"],["TR","story görüntüleme","818","/tr/"],["IT","guarda storie in anonimo","743","/it/"],["TR","anonim instagram hikaye izleme","479","/tr/"],["ES","ver historias de instagram online","372","/es/"],["EN","anon ig viewer","305","/en/"],["IT","storie anonime ig","193","/it/"],["EN","anonymous ig viewer","141","/en/"],["ES","mirar instagram anonimo","83","/es/"]]
t=Table(kw,colWidths=[20*mm,82*mm,32*mm,27*mm],repeatRows=1)
t.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),purple),("TEXTCOLOR",(0,0),(-1,0),colors.white),("FONTNAME",(0,0),(-1,0),"Helvetica-Bold"),("GRID",(0,0),(-1,-1),0.4,colors.HexColor("#D1D5DB")),("ROWBACKGROUNDS",(0,1),(-1,-1),[colors.white,light]),("FONTSIZE",(0,0),(-1,-1),8),("TOPPADDING",(0,0),(-1,-1),5),("BOTTOMPADDING",(0,0),(-1,-1),5)]))
story += [t, Spacer(1,4*mm), P("Use these phrases naturally in localized supporting copy and FAQs. Do not stuff misspellings into titles. Anony IG remains on the Turkish page.", "Bodyx"), P("Relevant SEMrush examples", "H2x"), bullet("instaviewer: position 12, volume 60.5K, KD 26"), bullet("instaviewer anonym: position 12, volume 1K, KD 27"), bullet("isntaviewer: position 11, volume 480, KD 21"), bullet("instavier: position 3, volume 110, KD 28"), PageBreak()]

story += [P("Fixes implemented", "H1x")]
fixes=["Removed 340 duplicate localized article routes; generated app pages reduced from 426 to 86.","Allowed /_next/ and /assets/ in robots.txt for rendering; retained blocks for APIs, admin, previews and /components/ fragments.","Added sitemap language alternates for root and localized static pages.","Normalized legacy article paths, typo folders, year variants and blog navigation.","Added 301 redirects for broken legacy articles and /blog.html to /en/blog/.","Shortened priority multilingual home titles and long article titles; Turkish Anony IG targeting was preserved.","Added npm run verify:links; production export passes across 119 indexable HTML files with zero unresolved internal targets."]
story += [bullet(x) for x in fixes]
story += [P("Deployment checklist", "H2x"), bullet("Deploy these changes, then run a fresh Screaming Frog production crawl."), bullet("Resubmit the non-www sitemap in GSC and remove the obsolete www sitemap submission."), bullet("Validate the 404 and canonical groups; request indexing only for locale home/tool pages."), bullet("Monitor 7-day and 28-day query/page deltas after Google recrawls."), bullet("Cloudflare remains unchanged."), PageBreak()]

story += [P("Safe backlink opportunities", "H1x"), P("These are opportunities, not guaranteed dofollow links. Avoid Telegram, masslinker and bulk directory packages."),]
links=[["Channel","Action","Risk / note"],["Product Hunt","Free product launch","Authentic launch; prepare assets"],["AlternativeTo","Suggest the app","Email verification and review"],["GitHub","Useful open-source companion","No empty link-only repository"],["Dev.to / Hashnode","Original technical case study","Disclose product relationship"],["Indie Hackers","Build/recovery case study","No link-only promotion"],["YouTube / Pinterest","Original demos and visuals","Link matching language page"],["Reddit / Quora","Helpful answers where allowed","UGC/nofollow; follow rules"],["Localized press","Pitch original data/research","Best authority potential"]]
t=Table(links,colWidths=[39*mm,67*mm,58*mm],repeatRows=1)
t.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),navy),("TEXTCOLOR",(0,0),(-1,0),colors.white),("FONTNAME",(0,0),(-1,0),"Helvetica-Bold"),("GRID",(0,0),(-1,-1),0.4,colors.HexColor("#D1D5DB")),("ROWBACKGROUNDS",(0,1),(-1,-1),[colors.white,colors.HexColor("#F9FAFB")]),("FONTSIZE",(0,0),(-1,-1),7.7),("VALIGN",(0,0),(-1,-1),"TOP"),("TOPPADDING",(0,0),(-1,-1),5),("BOTTOMPADDING",(0,0),(-1,-1),5)]))
story += [t, Spacer(1,5*mm), P("Priority roadmap", "H2x"), bullet("P0 — deploy crawler/canonical fixes; resubmit sitemap; validate 404s."), bullet("P1 — strengthen Turkish, Italian and Spanish home copy around measured GSC terms."), bullet("P1 — acquire 10-20 relevant editorial/domain links and stop mass-link activity."), bullet("P2 — publish transparent comparisons and safety content with first-party tests, screenshots, author credentials and update dates."), Spacer(1,5*mm), P("Sources", "H2x"), P("Google Search Console and Screaming Frog (signed-in property/crawl); SEMrush/HindSEO domain, organic competitor and backlink reports; Product Hunt launch guide: https://www.producthunt.com/launch; AlternativeTo FAQ: https://alternativeto.net/faq/", "Small")]

doc.build(story, onFirstPage=page_number, onLaterPages=page_number)
print(OUT)
