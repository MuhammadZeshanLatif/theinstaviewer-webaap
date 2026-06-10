const GOOGLE_AD_BANNER = `<div class="ad-banner my-3">
        <div class="container">
            <div class="ad-placeholder text-center">
                <ins class="adsbygoogle"
                     style="display:block"
                     data-ad-client="ca-pub-7120092717820361"
                     data-ad-slot="5578896826"
                     data-ad-format="auto"
                     data-full-width-responsive="true"></ins>
            </div>
        </div>
    </div>`;

const THIRD_PARTY_AD_MARKERS = /atOptions|bowlingprosperhalfbrother|atob\("PHN/;

const COMMENTED_VIGNETTE =
  /<!--\s*<script>\(function\(s\)\{s\.dataset\.zone=['"][^'"]+['"][\s\S]*?<\/script>\s*-->\s*/gi;

const AD_BANNER_BLOCK =
  /<div class="ad-banner[^"]*"[^>]*>[\s\S]*?(?:atOptions|bowlingprosperhalfbrother|atob\("PHN)[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/gi;

const INLINE_THIRD_PARTY_SCRIPTS =
  /<script type="text\/javascript">\s*atOptions\s*=\s*\{[\s\S]*?<\/script>\s*<script>\(function\s*\(\)\s*\{[\s\S]*?atob\([\s\S]*?<\/script>/gi;

/** Obfuscated atob injector (bowlingprosperhalfbrother etc.) — injects above header if left in HTML. */
const OBFUSCATED_INJECTOR =
  /<div>\s*<script>\s*\(function\s*\(\)\s*\{[\s\S]*?atob\([\s\S]*?\}\)\(\);\s*<\/script>\s*<\/div>/gi;

const BOWLINGPROS_SRC =
  /<script[^>]*src=["'][^"']*bowlingprosperhalfbrother[^"']*["'][^>]*>\s*<\/script>/gi;

/** Remove non-Google ad networks; keep or insert Google AdSense slots */
export function stripNonGoogleAds(html) {
  if (!html) {
    return html;
  }

  let result = html.replace(COMMENTED_VIGNETTE, "");
  result = result.replace(OBFUSCATED_INJECTOR, "");
  result = result.replace(BOWLINGPROS_SRC, "");

  if (!THIRD_PARTY_AD_MARKERS.test(html)) {
    return result;
  }

  result = result.replace(AD_BANNER_BLOCK, GOOGLE_AD_BANNER);

  let prev = "";
  while (prev !== result && INLINE_THIRD_PARTY_SCRIPTS.test(result)) {
    prev = result;
    result = result.replace(INLINE_THIRD_PARTY_SCRIPTS, "");
  }

  result = result.replace(
    /<script[^>]*>\s*\(\s*adsbygoogle\s*=\s*window\.adsbygoogle[\s\S]*?<\/script>/gi,
    "",
  );

  return result;
}
