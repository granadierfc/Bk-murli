# Murli Flow Product Blueprint

## Vision

Murli Flow should feel like a spiritual reading companion rather than a plain content website. Each day’s murli should be presented as a guided journey: calm visual theme, one section at a time, easy swiping, quick reading when time is short, and meaningful community discussion moderated with care.

## Core user experience

### 1. Daily Murli reading

- One murli per day
- Broken into around 7 to 8 swipeable cards or sections
- Rich reading viewer with beautiful typography, calm colors, and strong readability
- Full mode for deep reading
- Quick mode for compressed reading
- Calendar access for past dates

### 2. Personal reading tools

- Highlight meaningful points
- Track how many times a murli was read
- Track time spent in the current session
- Remember reading progress
- Notes and reflections per user
- Reading streaks and habit motivation

### 3. Community discussion

- Users submit extractions, insights, and questions
- Content is moderated before publishing
- Admin can refine, answer, or edit before approval
- Approved insights become visible to everyone
- Goal is collective benefit across regions and backgrounds

### 4. Daily metadata and structured content

- Summary / essence
- Themes
- Keywords
- Extracted teachings
- Suggested prompts or discussion points
- Quick-read sections

### 5. Tapasya journeys

- Each tapasya has purpose, rules, duration, attention points, and supporting guidance
- Day-wise reading/article
- External audio/video links
- Discussion prompts
- Daily spiritual practice or exercise
- Optional reporting / journaling by participants
- Possible participant verification/registration for serious practice
- Ongoing insights and Q&A
- Straight-line timeline view similar to a git history flow
- Calendar-based access for a specific tapasya day

## Feature status in current codebase

### Already present

- Daily Murli screen
- Full and quick reading modes
- Swipeable reader structure
- Reading progress persistence
- Session time tracking
- Calendar archive
- Q&A submission and moderation workflow
- User notes and insights areas
- Quiz support
- Reading streak and stats surfaces
- Admin dashboard
- Tapasya series list and day-wise detail
- Tapasya progress check-in

### Present but needs improvement

- Visual identity and theme polish
- Reader immersion and card presentation
- Highlighting experience
- Murli metadata presentation
- Tapasya timeline feel
- Information architecture across tabs
- README and project documentation

### Not yet fully implemented

- Strong paragraph-level highlight persistence across the app
- Tapasya participant registration / verification flow
- Tapasya calendar/day jump navigation
- Rich admin workflows for refining community answers before publish
- Multiple read-session analytics such as total read count per murli
- Public discussion threading / replies with moderation

## Recommended implementation phases

### Phase 1: Product foundation

- Clean documentation
- Stronger visual theme and navigation
- Better reader polish
- Reliable local run and build

### Phase 2: Reading depth

- Persisted highlights
- Better metadata chips and “essence” blocks
- Resume reading cues
- Improved mobile card interactions

### Phase 3: Community

- Admin refinement queue for questions and extractions
- Answer publishing flow
- Reactions and replies
- Clear moderation states

### Phase 4: Tapasya system

- Timeline + calendar navigation
- Participant registration / verification
- Daily reporting flow
- Shared reflections and moderated Q&A within tapasya

### Phase 5: Deployment and operations

- Production Supabase config
- Auth/domain setup
- Backup/content workflows for admins
- Analytics and usage dashboards

## Information architecture

### Main app

- Today
- Archive
- Stats
- Tapasya

### Murli sub-views

- Read
- Q&A
- Quiz
- Notes
- Insights

### Admin areas

- Overview
- Upload Murli
- Moderate Q&A
- Quizzes
- Summaries
- Tapasya

## Data model direction

### Murli

- Main murli record
- Day metadata
- Section records
- Quick-read section records
- Teaching extraction

### Community

- Submission
- Submission type
- Moderation state
- Admin-edited content
- Admin answer
- Likes / future replies

### Tapasya

- Series
- Day records
- Practice tasks
- Media links
- Discussion prompts
- Progress / journal entries
- Future participant verification status

## Immediate next build goals for this repository

- Improve the main reading UI and theme
- Make highlighting feel real and useful
- Improve the tapasya journey presentation
- Keep documentation aligned with implementation
