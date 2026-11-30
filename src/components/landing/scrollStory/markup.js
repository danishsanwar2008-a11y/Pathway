// Markup for the landing scroll story (ported from the founder-approved mockup public/mockups/scroll-story.html).
// The engine fills the empty layers; the EC count is set by the engine.
export const STORY_MARKUP = `<div class="story" id="story">
<div class="pin" id="pin">
    <canvas id="gl" aria-hidden="true"></canvas>
    <div class="layer" id="chips" aria-hidden="true"></div>
    <div class="layer" id="quiz" aria-hidden="true"></div>
    <div class="stage3d" id="stage3d" aria-hidden="true"><div class="world3d" id="wall3d"></div></div>
    <div class="stage3d" id="stage3dHl" aria-hidden="true"><div class="world3d" id="hl3d"></div></div>
    <div class="search" id="search" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
      <span class="ph" id="searchPh"></span><span id="searchText"></span><span class="caret" id="searchCaret"></span>
    </div>
    <div class="pick" id="pick" aria-hidden="true">
      <div class="row"><span class="logo">IS</span><div class="nm">International Space Settlement Design Competition</div></div>
      <div class="org">Space Settlement Design Competitions</div>
      <div class="tags"><span>Foundation</span><span>Hybrid</span><span>$50</span></div>
      <span class="add" id="pickAdd"><span class="go">Add to my roadmap</span><span class="done"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>Added to 10th grade</span></span>
    </div>
    <div class="slides" id="slides"></div>
    <div class="cues" id="cues"></div>
    <div class="cta" id="cta"><a class="btn" href="/quiz" tabindex="-1">Build my roadmap <b>→</b></a></div>
    <div class="ss-look" role="group" aria-label="Look of this section">
      <button type="button" data-look="light" aria-pressed="true">Light</button>
      <button type="button" data-look="dark" aria-pressed="false">Dark</button>
    </div>
  </div>
</div>`;
