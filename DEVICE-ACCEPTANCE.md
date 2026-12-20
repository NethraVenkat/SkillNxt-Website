# iPhone, screen-reader and keyboard acceptance

Status: user has an iPhone and a screen reader available, but reported that the
local preview is unreachable. Physical/reader execution is blocked by network
access; no device or spoken-feedback results have been received. No physical
iPhone/Android or actual screen-reader pass is claimed.
Browser emulation and accessibility-tree inspection are separate evidence.

For the current local candidate, connect the iPhone and this Windows computer to
the same trusted Wi-Fi, keep the computer awake, and open
[read-only device preview](http://10.57.1.56:4300/). The local address can change.
This serves only built website files and blocks every API call and non-read
method. It performs no database storage or email delivery. It is temporary HTTP;
real Turnstile/submission acceptance needs the separately approved HTTPS staging
deployment. Do not change firewall/router settings or expose it to the internet.
If Wi-Fi isolation/firewall blocks access, record that limitation and use the
approved protected HTTPS preview when deployment permission is granted.

The preview returned HTTP200 on this computer at its Wi-Fi address, and API paths
returned503 as designed. That does not establish reachability from the phone.
No firewall/router change or public exposure was made. A protected HTTPS preview
is the recommended next device-test route, requiring separate deployment approval.

Record: tester, date, iPhone model, iOS version, browser/version, screen-reader
name/version, tested URL/build, each result and defect reproduction. A checked
local box alone is not a test result or release approval.

## Physical iPhone Safari

1. [Home](http://10.57.1.56:4300/): portrait then landscape, scroll slowly down/up
   through every section; show/hide Safari address bar. Expected: no trapped page
   scroll, invisible headings, horizontal overflow, cropped controls or unwanted
   hero/header jumps. Check illustrations and approved animations remain present.
2. [Programs](http://10.57.1.56:4300/programs#grade-studio): cold-load and refresh
   this exact anchor, change grades, open the activity demonstration. Expected:
   target visible below sticky header, selected state and visible feedback.
3. [AI lab](http://10.57.1.56:4300/learning-areas/ai-coding-digital-skills#skill-lab),
   [robotics](http://10.57.1.56:4300/learning-areas/robotics-stem-innovation#robotics-lab),
   [enterprise](http://10.57.1.56:4300/learning-areas/entrepreneurship-business#skill-lab):
   refresh each anchor, wait for 3D, use the demonstration controls, nested phone
   scrolling and page scrolling. Expected: correct target, usable touch controls,
   no scroll lock, fallback if WebGL unavailable, no permanently faded content.
4. All remaining pages in the [URL directory](http://127.0.0.1:4290/WEBSITE-URL-DIRECTORY.html)
   can use the same path with origin `http://10.57.1.56:4300`. Expected: navigation,
   back/forward, footer, menus, FAQ, dialogs and contact category switches work.
5. [Contact](http://10.57.1.56:4300/contact?audience=parent): use only synthetic
   details to inspect keyboard layout, field labels, native required/email checks,
   category switch and zoom. **Do not submit**; this preview disables the backend.
   Actual successful submission, security challenge and error/success announcements
   remain pending approved HTTPS staging. No external test email is authorised.
6. iOS Settings > Accessibility > Motion > Reduce Motion: repeat Home and labs.
   Expected: content remains visible and controls usable. Restore your preference.
   Increase text size / browser Page Zoom to 200%; check reflow and reachable controls.
   Test both Wi-Fi and cellular on the later approved HTTPS preview (LAN needs Wi-Fi).

## Actual screen reader

On iPhone, VoiceOver is in Settings > Accessibility > VoiceOver. If using a
different screen reader, record its exact platform/browser and name. Test with
the reader actually running; a DOM/ARIA audit does not replace spoken output.

1. Navigate landmarks/headings and links; expected: one main, useful headings,
   named navigation and illustrations, no repeated decorative announcements.
2. Open/close the menu and Programs disclosure. Expected: expanded/collapsed state,
   understandable order, reachable items and sensible focus after closure.
3. Operate all six learning demonstrations, including sliders, reorder/choice
   controls and dialogs. Expected: names, current values/selection, instructions,
   updated results and focus return are understandable without sight. Record the
   words spoken, not just that ARIA attributes exist.
4. Contact school/parent/other category switches: expected: chosen category and
   appropriate fields announced. Required/email validation must identify the field
   and error. Do not submit from the read-only preview. On separately approved
   staging, verify Turnstile focus plus error, pending and success announcements,
   retained inputs after failure, and no duplicate success on rapid activation.
5. [FAQ](http://10.57.1.56:4300/faq): headings/questions and expanded state announced;
   [Privacy](http://10.57.1.56:4300/privacy): reading/link order coherent.

## Keyboard, on desktop or an attached iPhone keyboard

Tab to Skip to content, activate with Enter; expected: main receives focus.
Traverse navigation, Programs with Enter/Space and Escape, grade/station selectors,
FAQ, dialogs and forms. Expected: visible focus, correct order, no keyboard trap,
all controls operable and dialog focus restored. Test Shift+Tab, Home/End/arrow
keys where the control uses those native semantics. Record browser/version.

## Evidence to return

For each item return PASS / FAIL / BLOCKED plus device/reader/browser/version,
tested URL, and concise steps for any failure. Provide no personal enquiry data,
tokens or credentials. Android stays pending if no physical Android device is
available. Final acceptance is blocked by any unresolved usability defect and by
unverified real challenge/submission outcomes until approved staging exists.
