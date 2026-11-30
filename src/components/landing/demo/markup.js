// Markup for the landing demo (ported from the founder-approved mockup public/mockups/landing-demo.html).
export const DEMO_MARKUP = `<section class="demo" aria-labelledby="demo-title">
  <div class="wrap">
    <div class="head">
      <h2 id="demo-title">Your path, <em>year by year</em></h2>
      <p>A few quick answers become four years of real programs in order. Tick off first steps as you go, and swap anything that doesn’t fit.</p>
    </div>

    <div class="window">
      <div class="appbar" aria-hidden="true">
        <div class="brand"><i></i><span>PATHWAY</span></div>
        <div class="nav"><span>Research Tool</span><span>Guides</span><span class="on">My Roadmap</span><span>Progress</span></div>
        <span class="cta">Build My Roadmap <b>→</b></span>
        <svg class="burger" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 6h14M3 10h14M3 14h14"/></svg>
      </div>

      <div class="stage video" id="stage" inert>
        <div class="tabs" role="tablist" aria-label="Roadmap views">
          <button class="tab" role="tab" id="tab-roadmap" data-tab="roadmap" aria-selected="true" aria-controls="viewRoad"><span class="stack"><span class="t-off" aria-hidden="true">Roadmap</span><span class="t-on">Roadmap</span></span></button>
          <button class="tab" role="tab" id="tab-explore" data-tab="explore" aria-selected="false" aria-controls="viewExplore"><span class="stack"><span class="t-off">Explore ECs</span><span class="t-on" aria-hidden="true">Explore ECs</span></span></button>
          <span class="tab-ink" id="tabInk"></span>
        </div>

        <div class="view" id="viewRoad" role="tabpanel" aria-labelledby="tab-roadmap">
          <div class="rm-head">
            <div><div class="rm-label">Your direction</div><div class="rm-title">Science / Research</div></div>
            <div class="chips"><span class="chip">9th grade</span><span class="chip">Up to $500</span></div>
          </div>
          <div class="vp" id="vp">
            <div class="cam" id="cam"></div>
            <div class="sheen" id="sheen"></div>
            <div class="vp-fade"></div>
          </div>
        </div>

        <div class="view" id="viewExplore" role="tabpanel" aria-labelledby="tab-explore" data-hidden>
          <div class="xbody" id="xbody"></div>
        </div>

        <!-- Quiz breeze: real wording from src/lib/quizData.js -->
        <div class="quiz" id="dmQuiz" aria-hidden="true">
          <div class="qbar"><i id="qbar"></i></div>
          <div class="deck" id="deck">
            <div class="ghost g2"></div><div class="ghost g1"></div>
            <div class="qcard"><div class="qnum">Question 1</div><div class="qtext">What grade are you in?</div>
              <div class="qopts"><div class="qopt"><span class="radio"></span>8th or younger</div><div class="qopt"><span class="radio"></span>9th<span class="qsel"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5l3.2 3.2L14 5.8"/></svg>9th</span></div><div class="qopt"><span class="radio"></span>10th</div></div></div>
            <div class="qcard"><div class="qnum">Question 2</div><div class="qtext">How certain are you about what you want to pursue after high school?</div>
              <div class="qopts"><div class="qopt"><span class="radio"></span>I know exactly</div><div class="qopt"><span class="radio"></span>I have a general direction<span class="qsel"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5l3.2 3.2L14 5.8"/></svg>I have a general direction</span></div><div class="qopt"><span class="radio"></span>I have several interests</div></div></div>
            <div class="qcard"><div class="qnum">Question 3</div><div class="qtext">Which field is closest to the direction you have in mind?</div>
              <div class="qopts"><div class="qopt"><span class="radio"></span>Medicine / Health</div><div class="qopt"><span class="radio"></span>Science / Research<span class="qsel"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5l3.2 3.2L14 5.8"/></svg>Science / Research</span></div><div class="qopt"><span class="radio"></span>Engineering / Technology</div></div></div>
            <div class="qcard"><div class="qnum">Question 11</div><div class="qtext">How much could you realistically spend on a single opportunity?</div>
              <div class="qopts"><div class="qopt"><span class="radio"></span>Up to $100</div><div class="qopt"><span class="radio"></span>Up to $500<span class="qsel"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5l3.2 3.2L14 5.8"/></svg>Up to $500</span></div><div class="qopt"><span class="radio"></span>Up to $2,000</div></div></div>
            <div class="qcard"><div class="qnum">Question 13</div><div class="qtext">What’s a goal you’re working toward in high school?</div>
              <div class="qtype" id="qtype"><span id="qtyped">Build an independent research project and enter it in ISEF</span><span class="cover" id="qcover"></span><span class="caret" id="qcaret"></span></div></div>
          </div>
          <div class="building" id="building"><h3>Building your roadmap</h3><span class="bline" id="bline"></span><p>Real programs, 9th to 12th grade</p></div>
        </div>

        <div class="toast" id="toast" role="status" aria-live="polite"></div>
        <div class="cursor-layer" id="cursorLayer">
          <div class="cursor" id="cursor"><svg viewBox="0 0 22 22"><path d="M2 1.5l15 8.2-6.6 1.6-3.4 6.2z" fill="hsl(var(--foreground))" stroke="hsl(var(--background))" stroke-width="1.4" stroke-linejoin="round"/></svg></div>
        </div>
      </div>
    </div>

    <div class="controls">
      <p class="hint" id="hint">Your turn: tick a step, open ⋯ on any card, or swap an EC.</p>
      <div class="btns">
        <button class="ctl" id="pause" type="button" aria-pressed="false">
          <svg class="i-pause" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><rect x="2.5" y="2" width="3" height="10" rx="1"/><rect x="8.5" y="2" width="3" height="10" rx="1"/></svg>
          <svg class="i-play" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d="M3.5 2.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L4.4 1.7a.6.6 0 0 0-.9.5z"/></svg>
          <span id="pauseLabel">Pause demo</span>
        </button>
        <button class="ctl" id="skip" type="button">Skip the demo</button>
        <button class="ctl" id="replay" type="button" hidden>
          <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 7a4.5 4.5 0 1 0 1.4-3.3"/><path d="M2.5 2v2.5H5"/></svg>
          Replay demo
        </button>
      </div>
    </div>
  </div>
</section>`;
