# Sweet U Candles — FBLA 2027 presentation: developer handoff

44 frames, 12 slides, 3 transition frames, 1920 × 1080. Target running time 6:45.

## What is in this package

| Path | Use |
|---|---|
| `frames/` | One plain HTML page per frame, numbered in order. Every text, image, node and line is its own element with a stable `id`. Opens offline. |
| `manifest.json` | For each frame: every element's id, x, y, width, height, opacity and text, plus what was introduced, moved, restyled or removed since the previous frame. |
| `assets/` | Images as separate layers. Transparent ones are `.webp`. |
| `fonts/` | Playfair Display, Montserrat and JetBrains Mono, with licenses. `tree-glyphs-500.woff2` is JetBrains Mono's four tree characters, which the standard web version leaves out; S10.4 needs it to line up. No internet needed. |
| `reference/` | A picture of each frame, for checking the build. |

**How to build it:** treat each frame as a state, not a slide image. Keep one live element per `id` and animate it from its geometry in one frame to its geometry in the next. Do not crossfade whole frames. Next and Back (arrow keys or clicker) step through the 44 states; T4.1, T4.2 and T5.1 play through automatically without stopping.

## 1. Frame manifest and state changes

✔ = approved anchor frame. "In" = introduced, "Out" = concealed. Full lists are in `manifest.json`.

| # | ID | Frame | Change from the previous frame |
|---|---|---|---|
| 01 | S1.1 | Opening State | Opening state |
| 02 | S1.2 | Introduction ✔ | **In:** `tagline`, `info-block` |
| 03 | S2.1 | The Business | **In:** `ground`, `business-photo`, `title`, `business-divider`, `business-name`, `business-craft` +1 more<br>**Out:** `background-plate`, `candle-contact-shadow`, `hero-candle`, `brand-name`, `tagline`, `info-block` |
| 04 | S2.2 | The Mission | **In:** `mission-heal`, `mission-empower`, `mission-inspire`, `mission-line` |
| 05 | S3.1 | Existing Storefront | **In:** `site-browser`, `site-screenshot`, `site-caption`<br>**Moves:** `title`<br>**Out:** 9 elements (new slide) |
| 06 | S3.2 | Limited Personalization | **In:** `problem-1-link`, `problem-1-dot`, `problem-1-title`, `problem-1-text` |
| 07 | S3.3 | Conventional Ordering | **In:** `problem-2-link`, `problem-2-dot`, `problem-2-title`, `problem-2-text` |
| 08 | S3.4 | Disconnected Insights | **In:** `problem-3-dot`, `problem-3-title`, `problem-3-text`, `problem-3-source` |
| 09 | S4.1 | Central Solution | **In:** `candle-floor-shadow`, `central-candle`<br>**Restyled:** `title`<br>**Out:** 15 elements (new slide) |
| 10 | S4.2 | For Customers | **In:** `link-scent-dna`, `link-dot-scent-dna`, `link-scent-lab`, `link-dot-scent-lab`, `link-digital-ordering`, `link-dot-digital-ordering` +4 more |
| 11 | S4.3 | Our Solution ✔ | **In:** `link-smart-crm`, `link-dot-smart-crm`, `link-demand-forecasting`, `link-dot-demand-forecasting`, `link-cost-analysis`, `link-dot-cost-analysis` +4 more |
| 12 | T4.1 | Customer Features Rearrange | **Moves:** `header-customers`, `feature-scent-dna`, `feature-scent-lab`, `feature-digital-ordering`<br>**Out:** `title`, `link-scent-dna`, `link-dot-scent-dna`, `link-scent-lab`, `link-dot-scent-lab`, `link-digital-ordering` +13 more |
| 13 | T4.2 | Customer Features Converge | **Moves:** `feature-scent-dna`, `feature-scent-lab`, `feature-digital-ordering`<br>**Out:** `header-customers` |
| 14 | S5.1 | Customer Experience | **In:** `title`, `customer-viewport`, `customer-video-region`, `customer-video-glyph`, `customer-video-label`, `customer-video-note`<br>**Out:** `feature-scent-dna`, `feature-scent-lab`, `feature-digital-ordering` |
| 15 | S5.2 | Checkout Endpoint | **Restyled:** `customer-video-glyph`, `customer-video-label`, `customer-video-note` |
| 16 | T5.1 | The Order Travels | **In:** `business-viewport`, `label-customer-platform`, `label-business-platform`, `order-trail-sent`, `order-trail-ahead`, `order-origin` +2 more<br>**Moves:** `customer-viewport`<br>**Out:** `title`, `customer-video-region`, `customer-video-glyph`, `customer-video-label`, `customer-video-note` |
| 17 | S6.1 | Order Received | **In:** `title`, `business-video-region`, `business-video-glyph`, `business-video-label`, `business-video-note`<br>**Moves:** `business-viewport`<br>**Out:** `customer-viewport`, `label-customer-platform`, `label-business-platform`, `order-trail-sent`, `order-trail-ahead`, `order-origin` +2 more |
| 18 | S6.2 | Business Demonstration | **Restyled:** `business-video-label`, `business-video-note` |
| 19 | S7.1 | Two Platforms | **In:** 12 elements (new slide)<br>**Moves:** `title`<br>**Out:** `ground`, `business-viewport`, `business-video-region`, `business-video-glyph`, `business-video-label`, `business-video-note` |
| 20 | S7.2 | Application Logic | **In:** `trace-scent-dna`, `trace-scent-lab`, `trace-digital-ordering`, `trace-smart-crm`, `trace-demand-forecasting`, `trace-cost-analysis` +32 more |
| 21 | S7.3 | Technical Architecture ✔ | **In:** `trace-write`, `trace-write-head`, `trace-read`, `trace-read-head`, `label-write`, `label-read` +6 more |
| 22 | S7.4 | Follow the Customer Data | **In:** `journey-glow-scent-dna`, `journey-glow-smart-crm`, `journey-glow-write`, `journey-glow-read`, `journey-module`, `journey-inner-write` +7 more<br>**Moves:** `trace-write-head`, `trace-read-head`, `lane-scent-dna`, `lane-end-scent-dna`, `lane-scent-lab`, `lane-digital-ordering` +4 more<br>**Restyled:** `trace-scent-dna`, `trace-scent-lab`, `trace-digital-ordering`, `trace-smart-crm`, `trace-demand-forecasting`, `trace-cost-analysis` +24 more |
| 23 | S8.1 | Programming Logic & Code Quality ✔ | **In:** 37 elements (new slide)<br>**Restyled:** `title`<br>**Out:** 75 elements (new slide) |
| 24 | S8.2 | Naming Conventions | **Moves:** `category-marker-naming-conventions`<br>**Restyled:** `code-line-20`, `code-line-21`, `code-line-22`, `code-line-23`, `code-line-24`, `code-line-25` +25 more |
| 25 | S8.3 | Comments | **Moves:** `category-marker-naming-conventions`, `category-marker-comments`<br>**Restyled:** `code-line-20`, `code-line-22`, `code-line-24`, `code-line-27`, `code-line-37`, `code-line-38` +4 more |
| 26 | S8.4 | Modular Functions | **Moves:** `category-marker-comments`, `category-marker-modular-functions`<br>**Restyled:** `code-line-21`, `code-line-26`, `code-line-27`, `code-line-35`, `category-tint-comments`, `category-comments` +2 more |
| 27 | S8.5 | Programming Logic | **Moves:** `category-marker-modular-functions`, `category-marker-programming-logic`<br>**Restyled:** `code-line-21`, `code-line-23`, `code-line-25`, `code-line-26`, `code-line-27`, `code-line-29` +7 more |
| 28 | S8.6 | Data Structures | **Moves:** `category-marker-programming-logic`, `category-marker-data-structures`<br>**Restyled:** `code-line-20`, `code-line-23`, `code-line-25`, `code-line-27`, `code-line-29`, `code-line-30` +11 more |
| 29 | S9.1 | Validation Engine | **In:** 23 elements (new slide)<br>**Restyled:** `title`<br>**Out:** 37 elements (new slide) |
| 30 | S9.2 | Invalid Email | **In:** `input-card`, `output-card`, `rule-email-check`, `report-active`, `report-1-case`, `report-1-expected` +1 more<br>**Restyled:** `trace-input`, `trace-input-head`, `trace-output`, `trace-output-head`, `trace-record`, `trace-record-head` +3 more<br>**Out:** `input-slot`, `output-slot` |
| 31 | S9.3 | Inventory Constraint | **In:** `rule-inventory-check`, `report-2-case`, `report-2-expected`, `report-2-actual`<br>**Moves:** `report-active`<br>**Restyled:** `input-card`, `output-card`, `rule-email-highlight`, `rule-email`, `rule-inventory-highlight`, `rule-inventory` +1 more<br>**Out:** `rule-email-check` |
| 32 | S9.4 | Valid Transaction | **In:** `rule-email-check`, `report-3-case`, `report-3-expected`, `report-3-actual`<br>**Moves:** `report-active`<br>**Restyled:** `input-card`, `output-card`, `trace-output`, `trace-output-head`, `trace-record`, `trace-record-head` +5 more |
| 33 | S10.1 | Testing Documentation | **In:** 21 elements (new slide)<br>**Moves:** `report-head-case`, `report-head-expected`, `report-head-actual`, `report-1-case`, `report-1-expected`, `report-1-actual` +6 more<br>**Restyled:** `title`<br>**Out:** 23 elements (new slide) |
| 34 | S10.2 | README and Installation | **In:** `doc-requirements-title`, `requirement-node`, `requirement-npm`, `doc-installation-title`, `doc-commands`, `doc-address`<br>**Moves:** `nav-selection`<br>**Restyled:** `file-tab`, `nav-testing`, `nav-readme`, `doc-title`<br>**Out:** `doc-results-title`, `suite-table`, `suite-head-name`, `suite-head-result`, `suite-1-name`, `suite-1-result` +16 more |
| 35 | S10.3 | User Documentation | **In:** `doc-customer-title`, `workflow-scent-dna`, `workflow-scent-lab`, `workflow-digital-ordering`, `doc-business-title`, `workflow-smart-crm` +2 more<br>**Moves:** `nav-selection`<br>**Restyled:** `file-tab`, `nav-readme`, `nav-workflows`, `doc-title`<br>**Out:** `doc-requirements-title`, `requirement-node`, `requirement-npm`, `doc-installation-title`, `doc-commands`, `doc-address` |
| 36 | S10.4 | Organized Project Source | **In:** `source-tree`, `doc-separation`<br>**Moves:** `nav-selection`<br>**Restyled:** `file-tab`, `nav-workflows`, `nav-architecture`, `doc-title`<br>**Out:** `doc-customer-title`, `workflow-scent-dna`, `workflow-scent-lab`, `workflow-digital-ordering`, `doc-business-title`, `workflow-smart-crm` +2 more |
| 37 | S10.5 | Complete Documentation | **In:** `doc-dependencies-title`, `dependency-table`, `dependency-head-name`, `dependency-head-license`, `dependency-1-name`, `dependency-1-license` +10 more<br>**Moves:** `nav-selection`<br>**Restyled:** `file-tab`, `nav-architecture`, `nav-credits`, `doc-title`<br>**Out:** `source-tree`, `doc-separation` |
| 38 | S11.1 | Refinement Process | **In:** 22 elements (new slide)<br>**Restyled:** `title`<br>**Out:** 27 elements (new slide) |
| 39 | S11.2 | First Customer Feedback | **In:** `improvement-customer-1`<br>**Restyled:** `trace-customer-1-in`, `trace-customer-1-out`, `chevron-customer-1`, `feedback-customer-1`<br>**Out:** `improvement-customer-1-slot` |
| 40 | S11.3 | Second Customer Feedback | **In:** `improvement-customer-2`<br>**Restyled:** `trace-customer-1-in`, `trace-customer-1-out`, `trace-customer-2-in`, `trace-customer-2-out`, `chevron-customer-1`, `chevron-customer-2` +3 more<br>**Out:** `improvement-customer-2-slot` |
| 41 | S11.4 | Business-Owner Feedback | **In:** `improvement-owner`<br>**Restyled:** `trace-customer-2-in`, `trace-customer-2-out`, `trace-owner-in`, `trace-owner-out`, `chevron-customer-2`, `chevron-owner` +3 more<br>**Out:** `improvement-owner-slot` |
| 42 | S11.5 | Completed Refinement | **In:** `future-divider`, `future-development`<br>**Restyled:** `trace-owner-in`, `trace-owner-out`, `chevron-owner`, `feedback-owner`, `improvement-owner` |
| 43 | S12.1 | Return to the Candle | **In:** `background-plate`, `candle-contact-shadow`, `hero-candle`<br>**Out:** 25 elements (new slide) |
| 44 | S12.2 | Thank You | **In:** `closing-title`, `closing-line`, `closing-brand` |

## 2. Shared design properties

| Property | Value |
|---|---|
| Ground | Ivory `#FAF7F2`. Slides 2, 3, 4, 5, 6 and 11 add `ground.jpg` (soft window light). Slides 7 to 10 stay flat. Slides 1 and 12 use `hero-plate.jpg`. |
| Headline plum | `#5A2541` |
| Customer accent | Amethyst `#78506F`, lines `#BD8FAF`, tint `#EADDE8` |
| Business accent | Amber `#C79A63`, text on ivory `#85592A` |
| Dark surfaces | Charcoal `#2B2230`, header `#231B28`, border `#6B5670` |
| Validation | Rejected `#A8443F` (on dark `#EFA39A`), accepted `#3E7653` (on dark `#A7C9AE`) |
| Headlines | Playfair Display 500, 76px, centered. Slides 5 and 6 use 50px to give the video more room. Slides 1 and 12 use 200px. |
| Subheads | Playfair Display 600, 30 to 60px |
| Body and labels | Montserrat 500 to 700, 24px minimum |
| Code | JetBrains Mono 500, 34px, ligatures off |
| Margins | 96px left and right. The prototype viewports use 176px. |
| Image treatment | Light from the upper left, soft shadow to the lower right, no borders on product images |

**Color meaning is fixed everywhere:** plum is customer, amber is business.

## 3. Persistent elements

| Element | IDs | Where |
|---|---|---|
| Slide title | `title` | Slides 2 to 11 (except T4.1, T4.2, T5.1) |
| Candle (one file, `candle.webp`) | `hero-candle`, `central-candle`, `order-candle` | Slides 1 and 12, slide 4, T5.1 and S6.1 |
| Feature groups | `feature-scent-dna`, `feature-scent-lab`, `feature-digital-ordering` | S4.2 to T4.2 |
| Prototype windows | `customer-viewport`, `business-viewport` | S5.1 to S6.2 |
| Platform nodes | `node-customer-platform`, `node-business-platform` | Slide 7 |
| Processor | `node-application-logic` | Slides 7 and 9 |
| Test table | `report-*` | Slides 9 and 10 |
| Repository navigation | `nav-testing`, `nav-readme`, `nav-workflows`, `nav-architecture`, `nav-credits` | All of slide 10. The five entries never move. |
| Sidebar selection | `nav-selection` | All of slide 10. Slides down exactly one row (78px) per frame. |
| Refinement panel | `refinement-panel`, `chevron-*` | All of slide 11 |

Match IDs within a slide. Across slides, use the table below: on slide 7, `feature-…` IDs are text labels, not the slide 4 image groups.

## 4. Elements that transform between slides

Geometry is x, y · width × height.

| From | To | Movement |
|---|---|---|
| S3.4 storefront and problems | S4.1 `central-candle` | Storefront recedes, candle emerges at 804.4, 390.7 · 311.2 × 430.5 |
| S4.3 three customer groups | T4.1, then T4.2 | Regroup into a row, then into a central cluster. The business side and candle fade out. |
| T4.2 cluster | S5.1 `customer-viewport` | Cluster expands through a mask into 176, 108 · 1568 × 922 |
| S5.2 `customer-viewport` | T5.1 `customer-viewport` and `order-candle` (868, 266 · 184 × 254.5) | Window contracts to the left while the candle rises out of it along `order-trail-sent`, then `order-trail-ahead` |
| T5.1 `order-candle` | S6.1 `business-viewport` | The candle reaches `order-arrival` and fades into the business window as it expands to 176, 108 · 1568 × 922. The recording then shows the order inside the app. No separate notification. |
| S6.2 `business-viewport` | S7.1 `node-business-platform` (1392, 266 · 456 × 256.5) | Window contracts into the node. The node is exactly 16:9 and the window is slightly taller, so crossfade the contents. |
| S7.4 `node-application-logic` (636, 266 · 648 × 307.5) | S8.1 `editor` (96, 176 · 1728 × 820) | Exact 2.667× scale on the same vertical center line |
| S8.6 `editor` | S9.1 `node-application-logic` (700, 196 · 520 × 524) | Code, tab and categories fade first, then the dark shape contracts |
| S9.4 `test-report` (96, 748 · 1728 × 268) | S10.1 `repository` (96, 176 · 1728 × 820) | Same left edge, width, sidebar width and column positions, so the panel simply grows upward (its bottom edge rises 20px). `report-*` rows keep their IDs and slide into the second table, `test-report-table` (Expected and Actual keep the same x positions), while the first table fades in above; the row highlight fades. |
| S10.5 `repository` | S11.1 first feedback slot | Document narrows into the first feedback card at the left |
| S11.5 three improvement cards | S12.1 `hero-candle` (1207.9, 91 · 532 × 736) | Cards converge and crossfade into the candle |

## 5. The three transition frames

- **T4.1:** customer features in a row.
- **T4.2:** customer features converged. T4.1 to T4.2 to S5.1 should take 2 to 3 seconds in total.
- **T5.1:** the order travels from customer to business.

## 6. Replaceable recording regions

| Region | ID | Geometry |
|---|---|---|
| Customer recording | `customer-video-region` | 178.5, 148 · 1563 × 879.5 (16:9) |
| Business recording | `business-video-region` | 178.5, 148 · 1563 × 879.5 (16:9) |

Record both at 1920 × 1080. Put the video at the region's geometry and remove `…-video-glyph`, `…-video-label` and `…-video-note`. S5.2 is the held last frame of the customer recording.

## 7. Replaceable code and data

| Placeholder | Where | Needed |
|---|---|---|
| `customer-video-region`, `business-video-region` | Slides 5 and 6 | The two screen recordings |

Everything else is final content. Slide 8 is the real `aggregateAnswers` function, `src/lib/domain/scentdna.ts` lines 20 to 40. Its element ids use the real line numbers: `code-line-20` to `code-line-40`.

## 8. Programming category colors

| Category | Frame | Color | Highlighted now |
|---|---|---|---|
| Naming Conventions | S8.2 | `#E3A9C9` | Five names: 20, 22, 24, 37, 38 |
| Comments | S8.3 | `#A7C9AE` | The comment on line 27 |
| Modular Functions | S8.4 | `#C1B2EF` | Function calls on 21, 26, 35 |
| Programming Logic | S8.5 | `#E9BC78` | Loops 23, 29; checks 25, 27, 31; adding weights 31; completion 38 |
| Data Structures | S8.6 | `#8FC9CA` | Input 20, collections 23 and 29, lookup 30, result object 34 to 39 |

**Active state:** the category bar grows from 5px to 13px, its label turns bold white on a 34% tint, and the other labels dim. Exact phrases get a 17% tint (34% for Naming Conventions) and a 4px underline in the category color. Their lines get a 10% tint (20% for the result object) and a 12px bar on the left edge, except in Naming Conventions, which marks only the names. Active line numbers brighten. All other code drops to 70% opacity. Nothing in the editor moves.

## 9. Step order inside a frame

**S9.2 to S9.4**, about 2 seconds each: (1) the input appears and its arrow draws, (2) the matching check in `node-application-logic` lights up, (3) the result appears in the output card, (4) `trace-record` draws downward and the new `report-*` row is added, with its green check last. The check means the actual result matched the expected one, so a correct rejection also gets a check. `report-active` marks the newest row. Earlier rows stay.

**S7.4:** draw the `journey-*` lines in order: ScentDNA into the application logic, down the write line, through the shared data layer, up the read line, out to Smart CRM. Then fade in `journey-source` and `journey-result`. Scent Lab stays quiet here on purpose: a custom blend does not replace the saved ScentDNA profile.

**S10.1 to S10.5:** the window, sidebar and entries stay still. `nav-selection` slides down one row while the document inside changes with a short fade. S10.4's `source-tree` is plain text in a code block: keep its spaces and line breaks exactly.

**S11.2 to S11.4:** a plum (or gold) signal runs along `trace-*-in`, its `chevron-*` fills in, the signal leaves along `trace-*-out`, and the improvement card appears. Finished rows stay at full strength.

## 10. Timing

| Slide | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Seconds | 20 | 25 | 30 | 30 | 60 | 60 | 30 | 35 | 30 | 40 | 35 | 10 |

## 11. Must be verified before competing

- [ ] Customer feedback on slide 11 confirmed with real participants, including whether each one changed the design or validated it. The slides no longer carry a draft note; it sits beside slide 11 on the canvas.
- [ ] The three actual outcomes on S9.2 to S9.4 and S10.1 confirmed by the team
- [ ] "Owner consultation" (S3.4) and the owner card on slide 11 reflect a real conversation with the Sweet U Candles owner
- [ ] AI use and AI-generated images credited wherever the competition rules require it, since S10.5 no longer mentions them
- [ ] Both screen recordings, with the business one opening on the new order
