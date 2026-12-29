# Catalog

Read the reference of an item before using it.

## Chat

- [composer](references/composer.md): Where people ask. It carries the model, the freedom of the agent, the voice, the folder and the apps without getting in the way. **When:** People write to an assistant or to each other.
- [tool-input](references/tool-input.md): A question with the tools it may use in plain sight. Each one opens its name when you turn it on. **When:** The person decides, on each message, if the agent can search or run code.
- [pill-input](references/pill-input.md): A small pill that opens when you write. What you send leaves with the wind. **When:** A quick message in a corner, a widget or the end of a page.
- [mention-input](references/mention-input.md): Write @ and call an app by its name. It drops into the tray and goes with the message. **When:** A message can bring in apps, files or other agents.
- [voice-input](references/voice-input.md): Type, or press the microphone and see your voice become words. **When:** People can say what they need, then correct it before sending.
- [depth-input](references/depth-input.md): A question, and how deep the agent should go for the answer. The line sinks with it. **When:** A longer answer costs time or money, and the person should choose.
- [message](references/message.md): One chat message with a face: retry it, compare the versions and say what was wrong. **When:** Showing what a person or an assistant wrote.
- [streaming-answer](references/streaming-answer.md): A whole answer from its first word: text, code and sources that arrive without jumps. **When:** Showing a Markdown answer while a model writes it.
- [conversation](references/conversation.md): A transcript that follows new text, lets people read in peace, and ties a knot at every question. **When:** Messages arrive while people read.
- [reasoning](references/reasoning.md): A tangle while it thinks. It pulls straight and ties a bow when the answer is clear. **When:** The model spends time reasoning before it answers.
- [sources](references/sources.md): Citations that show the exact words behind a claim, and a pile of sources that opens. **When:** An answer relies on documents or web pages.
- [question-card](references/question-card.md): The agent looks over the card at the answer you point to, and leaves room for your own words. **When:** The agent can't continue without a decision.
- [code-block](references/code-block.md): Code with color, line numbers and notes from the agent on the exact line. **When:** Showing code or terminal output people may copy.

## Agents

- [agent-fan](references/agent-fan.md): Pick a specialist from a hand of character cards. **When:** Several agents can take the same request.
- [tool-call](references/tool-call.md): One agent tool call in one line, with a live timer, input and output on demand, and retry. **When:** An agent runs a tool and people should be able to follow or inspect it.
- [approval-card](references/approval-card.md): Asks a person before an agent acts, and recovers when the answer can't be saved. **When:** An agent is about to spend, send, publish, change or delete something.
- [task-plan](references/task-plan.md): The steps an agent intends to take, and how far it got. **When:** The work has several steps worth following.
- [agent-tree](references/agent-tree.md): Who started whom: agents and their helpers, with status, time and cost. **When:** An agent delegates to other agents.
- [trace-waterfall](references/trace-waterfall.md): Where the time of a run went, step by step on one timeline. **When:** Finding out why a run is slow or where it failed.
- [context-meter](references/context-meter.md): How full the context window is, and what fills it. **When:** Long conversations can run out of room.
- [file-diff](references/file-diff.md): What changed in a file, from a unified diff. **When:** An agent edited text or code.
- [agent-room](references/agent-room.md): The team as one liquid. Work stretches out of an agent and melts into the next, and whoever needs you swells up in front. **When:** People should feel that several agents are working together for them.
- [hold-button](references/hold-button.md): A confirmation you feel: wind fills the button while you hold it, and leaves if you let go. **When:** One deliberate action can't be undone, such as deleting or publishing.
- [card-pocket](references/card-pocket.md): The card of an agent, in its own pocket. The stitches fill as it spends. **When:** An agent can pay on its own, with a limit.
- [soft-send](references/soft-send.md): An agent's action drifts away slowly enough for you to catch it. **When:** An agent may act without asking, but a person should be able to stop it.
- [agent-flock](references/agent-flock.md): A lead and its helpers, flying in formation. Open it and each one lands beside its task. **When:** One agent hands parts of a job to others, and the place is small.
- [agent-watch](references/agent-watch.md): One agent kept in view while you do something else. Each finished step ties a bow on its tail. **When:** An agent works for minutes and may need a yes in the middle.
- [job-line](references/job-line.md): The work waiting for your agents, pegged on a line. Whoever is free takes the next one down. **When:** Many jobs wait for a few workers.
- [agent-router](references/agent-router.md): Requests come in, one agent reads them and each flies to the right desk. A person can correct it, and it learns. **When:** One inbox feeds several agents.
- [agent-mark](references/agent-mark.md): Twelve hand-drawn wind creatures that give each agent a face and a mood. **When:** Several agents appear and people should tell them apart at a glance.
- [agent-presence](references/agent-presence.md): Who is working right now, with whoever needs you first. **When:** The header or sidebar of an app where agents work in the background.
- [handoff-card](references/handoff-card.md): One agent gives its work to another, and you see exactly what goes with it. **When:** Work moves between agents, or from an agent to a person.
- [autonomy-dial](references/autonomy-dial.md): How far an agent may go alone, with the consequences in view. **When:** Someone decides how much an agent can do without asking.
- [run-replay](references/run-replay.md): A finished run you can play again, moment by moment. **When:** Understanding how an agent got to a result, or where it went wrong.
- [app-logo](references/app-logo.md): The real logos of Gmail, Outlook, Slack, Notion, GitHub and twenty-one more. **When:** Naming the app where an agent reads or acts.
- [tech-logo](references/tech-logo.md): The real logos of Python, React, Docker, LangGraph and twenty-six more. **When:** Saying what something is built with.
- [ai-logo](references/ai-logo.md): The real logos of Claude, Codex, Antigravity, Kimi and fourteen more. **When:** Saying which model or product does the work.
- [status-icon](references/status-icon.md): One icon per state, the same everywhere. **When:** Showing the state of agent work beside its name.
- [agent-icon](references/agent-icon.md): A set of original glyphs for orchestration, memory and inference. **When:** An agent action needs a recognizable mark.
- [source-dropzone](references/source-dropzone.md): Choose local documents for an agent to read. **When:** You need a file picker for retrieval sources.
- [checkpoint-tree](references/checkpoint-tree.md): Rewindable agent history with branched lanes, rollback preview and safe two-step rewind. **When:** People should be able to inspect snapshots, fork an approach or roll an agent back.
- [agent-consensus](references/agent-consensus.md): Compares parallel proposals from multiple agents with converging lanes to pick or merge them. **When:** Several agents propose competing answers or plans and a person chooses the winner.
- [token-flow](references/token-flow.md): Architectural flow conduit showing prompt, cached, reasoning and output tokens with throughput and cost. **When:** Showing how one turn or run spent tokens and whether prompt caching helped.
- [model-picker](references/model-picker.md): Compare and switch AI models with official brand marks, context windows, cost and capabilities. **When:** People choose between models with different strengths, limits or prices.

## App

- [button](references/button.md): A button that keeps its width and keyboard focus while it loads. **When:** Someone triggers an action.
- [text-field](references/text-field.md): A labeled input whose error unfolds without a jump. **When:** Asking for a short text or number.
- [switch](references/switch.md): A setting that is on or off. **When:** The change applies on its own.
- [segmented-control](references/segmented-control.md): Two to five options with a pill that slides between them. **When:** Switching a view or a period.
- [range-slider](references/range-slider.md): One value, six ways to feel it: a string, a wave, a tank, a bead, a ruler and stops. **When:** Choosing an amount where the feeling matters as much as the number.
- [menu](references/menu.md): Actions or a single choice, opened from a button. **When:** There are several actions on one thing, or a choice like the model.
- [command-menu](references/command-menu.md): Search every action from the keyboard. **When:** The app has many places or actions and frequent users.
- [dialog](references/dialog.md): A focused question or a short form above the page. **When:** People must finish or cancel before going on.
- [toast](references/toast.md): A short confirmation, with room for Undo. **When:** Something finished and people may want to undo it.
- [data-table](references/data-table.md): Rows you can sort and select, with loading, empty and error built in. **When:** People compare many things with the same fields.
- [key-figures](references/key-figures.md): The few numbers that answer the question, each with the breeze that brought it here. **When:** Two to four numbers sum up an answer or a page.
- [commit-calendar](references/commit-calendar.md): The calendar every developer knows, a year of days in one bar. A breeze fills it in, and the days near the pointer rise to meet it. **When:** Show when somebody works: commits, runs, posts.
- [year-meadow](references/year-meadow.md): A year of work as a meadow. Every day is a blade of grass, the best ones bloom, and a small creature walks you to the day you point at. **When:** You want people to enjoy a year of activity: contributions, runs, workouts.
- [tide-chart](references/tide-chart.md): A line against its past. Drag over the part you don’t understand and ask about it. **When:** Something changes over time, and people wonder why.
- [folder-nest](references/folder-nest.md): A folder that shows what it keeps. Come closer and the papers look out to see who it is. **When:** People choose between a few folders.
- [badge](references/badge.md): A word or two about the state of something. **When:** A state helps to scan a list.
- [empty-state](references/empty-state.md): What goes here, and how to start. **When:** A list, table or page has nothing to show.
- [site-header](references/site-header.md): The top of a public page, with links that fold into a menu when they don’t fit. **When:** Pages people can visit without an account.
- [file-tree](references/file-tree.md): Files on a thread that runs from the top to the one that is open. It shows what changed and who is writing. **When:** People move around a project, or watch an agent work in it.
- [person-mark](references/person-mark.md): The initials of people without a photo, each on its own paper. The same name always gets the same one. **When:** A list of people has missing photos.

## Navbars

- [mega-nav](references/mega-nav.md): The bar of a big shop. One sheet comes down for all of it, changes size as you go along, and its lines fall in one after another. **When:** A public site with many places to go, in clear groups.
- [chapter-nav](references/chapter-nav.md): A shelf with every product drawn, and under it the bar of the one you are reading. The shelf stays behind, the bar comes with you and shows the price. **When:** One product has its own long page among several.
- [quiet-nav](references/quiet-nav.md): A dark bar that says little. Its sheet hangs from the end, keeps its groups in a tray, and what you are not looking at steps back. **When:** A tool for people who work in it all day.
- [ledger-nav](references/ledger-nav.md): A bar that lies flat on the page and stands up as a card when you open it. Bar and sheet are one paper, ruled in columns. **When:** You have many products and each needs a line that explains it.
- [glass-nav](references/glass-nav.md): A pane of dark glass that floats over the page. Its edge catches the light of the pointer, and it leaves while you read. **When:** The first screen is a picture and the bar should not cut it.
- [curtain-nav](references/curtain-nav.md): A curtain of big words over a dimmed page. The word you are on stays and says what it is, and the others wait. **When:** Your products have short names people should remember.
- [tuck-nav](references/tuck-nav.md): The two lines of an app. When the page moves the first one leaves, and the logo comes down to stand beside the tabs. **When:** An app with teams, projects and a row of places inside each one.
- [journey-nav](references/journey-nav.md): A search that is the whole bar. Scroll and it folds into a capsule, press it and it opens again where you pressed. **When:** People arrive to look for something with a place, a date and a number.
- [nav-sheet](references/nav-sheet.md): The sheet all the others are made with. It slides from one name to the next and takes the size of what it holds. **When:** You want your own look over a menu that already works.

## Sidebars

- [rail-sidebar](references/rail-sidebar.md): A strip of places that never leaves and, beside it, everything in the one you are in. Dark, dense and quick to fold. **When:** A tool with teams, projects and many views, used all day.
- [page-sidebar](references/page-sidebar.md): Pages inside pages. The icon of a page turns into its arrow when you come near, and a new one starts with its name under your hands. **When:** People write and organize their own pages.
- [chat-sidebar](references/chat-sidebar.md): The side of a chat. It folds into a strip where the logo turns into the way back, and every conversation can be renamed, pinned or removed. **When:** An assistant that keeps its conversations.
- [channel-sidebar](references/channel-sidebar.md): The rooms of a team. What you have not read is bold, what called you wears a number, and when something waits out of sight a button takes you there. **When:** Many people talk in many rooms.
- [drill-sidebar](references/drill-sidebar.md): A long list of places, one level at a time. A line with more inside slides you in, and the search looks through every level at once. **When:** A console or documentation with dozens of pages in clear groups.
- [space-sidebar](references/space-sidebar.md): Tabs that stand on their side, in spaces with a color each. Swipe the list and the next space comes with its color, while your favorites stay where they are. **When:** People keep many things open and change between parts of their life.
- [side-frame](references/side-frame.md): The side all the others are made with. Drag its edge, fold it, and rest the pointer where it was to look inside without opening it. **When:** You have your own list and want it to behave like a real app.

## Blocks

- [draft-review](references/draft-review.md): Edit a proposed reply, read the evidence and seal the approved draft. **When:** A person checks agent-written messages before delivery.
- [voice-session](references/voice-session.md): A voice agent that shows when it can hear you and lets you interrupt an answer. **When:** You already have audio events and a transcript.
- [source-import](references/source-import.md): Review the files an agent will be able to use before adding them to memory. **When:** People need to check a batch before indexing it.
- [agent-chat](references/agent-chat.md): A complete chat: answers, reasoning, tools, approvals, sources and a model menu. **When:** Adding an assistant to a product.
- [agent-run](references/agent-run.md): One run in full: plan, agents, timeline and context. **When:** People follow or debug the work of several agents.
- [approval-inbox](references/approval-inbox.md): Everything waiting for a person, answered one after another. **When:** Several agents ask for permission.
- [usage-overview](references/usage-overview.md): What was spent, when, and by whom. **When:** People control the cost of agents or models.
- [sign-in](references/sign-in.md): Email and password, with errors that say how to go on. **When:** The app has its own accounts.
- [agent-crew](references/agent-crew.md): Live roster of agents working together, with state filters, spend and stop or retry controls. **When:** An operator monitors several active agents and needs to interrupt or retry individuals.
- [change-summary](references/change-summary.md): Multi-file agent patch review with expandable diffs, per-file revert and batch accept. **When:** An agent edited several files and a person reviews the whole patch set.
- [connector-ring](references/connector-ring.md): The apps around an agent. Connecting one ties a thread of wind to it and pulls it closer. **When:** People choose which apps an agent may use.
- [day-brief](references/day-brief.md): What the agents did, told as a landscape whose light follows the hour. **When:** Someone comes back and wants to know what happened.
- [odds-card](references/odds-card.md): What people think will happen. Pass over the line and every number goes back to that moment; press one to say what you think. **When:** A team or an audience guesses together: a release date, a game, a vote.
- [knockout-tree](references/knockout-tree.md): Everyone’s way to the final. Pass over a name and its whole path lights up; go round by round and the tree folds and opens. **When:** A tournament, a contest between models or designs, anything where one of two goes on.
- [attach-tray](references/attach-tray.md): Files that fall into a tray. Bring them over and it opens; each one goes up inside its own icon, and you can look at it or hear it right there. **When:** People add a few files to a message, a form or an agent.
- [swap-panel](references/swap-panel.md): Money for money. Figures rise one by one as you type, the two sides trade places with a turn, and it tells you when it is too much. **When:** People change one thing for another: currencies, credits, points.
- [sign-in-sheet](references/sign-in-sheet.md): Signing in without leaving the page. One sheet that grows and shrinks with each step, takes the code as you type it, and goes away with a push. **When:** People can look around first and sign in when they need to.
- [decision-deck](references/decision-deck.md): Pending decisions as cards you can hold: push right to approve, left to refuse. **When:** Several small decisions wait and each takes a glance.
- [margin-review](references/margin-review.md): Agents read along in the margin, and their ideas open inside the text, word by word. **When:** Agents suggest changes to something a person wrote.
- [flow-canvas](references/flow-canvas.md): Work drawn as kites on strings. The strings sway when a step moves, and carry the job along when it runs. **When:** Steps depend on each other, or several agents work at once.
- [crew-sidebar](references/crew-sidebar.md): The side of an app where agents work all day. Put one to sleep with a switch, and read the day in the grass. **When:** People watch over a few agents that run by themselves.
- [server-panel](references/server-panel.md): Every MCP server of an agent, what each tool may do and what it did last. **When:** People connect servers and need to decide what runs alone.
- [model-compare](references/model-compare.md): One question answered by several models, side by side. Point at an idea and see who else had it. **When:** People choose a model or want a second opinion.
- [person-record](references/person-record.md): All you know about a customer: who they are, how often you talk and what you promised. **When:** Sales or support open one person at a time.
- [inbox-panes](references/inbox-panes.md): A mailbox in three sheets: the places, the messages and the one you are reading. **When:** People answer mail or tickets for a good part of the day.
- [talk-rooms](references/talk-rooms.md): Messages between people and groups, with photos in a pile that opens like a hand of cards. **When:** People talk with each other in your app.
- [welcome-steps](references/welcome-steps.md): The first questions of an app, on a departure board that turns its letters as people choose. **When:** A few answers change what people see first.
- [date-range](references/date-range.md): Two dates in one gesture. Press a day and pull, and a ribbon unrolls week by week. **When:** People look at a period: reports, invoices, bookings.
- [reading-rail](references/reading-rail.md): The contents of a long text as lines in the margin. Each one is as long as its part and fills as you read. **When:** A page has four parts or more.
- [logo-breeze](references/logo-breeze.md): Logos pegged on a string that the wind carries. Drag it, throw it, or stop it with the pointer. **When:** You have more logos than fit in a row.
- [app-shell](references/app-shell.md): The frame of an app: a sidebar where agents live beside the places, a sheet for the page and another for its details. **When:** Several pages share navigation and agents.
- [feature-mosaic](references/feature-mosaic.md): What a product does in six tiles, and each tile holds a scene you can touch instead of an icon. **When:** Your landing page explains several features at once.
- [desk-frame](references/desk-frame.md): The frame of a dense app: places on the left, one clear sheet for the work, and a single color. **When:** Your app has many places and each one is full of data.

## Screens

- [assistant-home](references/assistant-home.md): A quiet start for a new conversation, with specialists, model selection and recent projects. **When:** You need a home for several agents.
- [agent-chat-screen](references/agent-chat-screen.md): Follow a team conversation while checking the sources and editing a draft beside it. **When:** A person works alongside an agent on a specific deliverable.
- [voice-screen](references/voice-screen.md): A voice workspace with a live turn, interruptions and a written record. **When:** A person needs to see past turns while talking.
- [collect-screen](references/collect-screen.md): Who owes you, how the weeks look, and the reminder already written. **When:** People chase invoices and want to know who to write to first.
- [free-time-screen](references/free-time-screen.md): When everybody can. Take people in and out, and the week lights up where there is room. **When:** A few busy people have to find one time to meet.
- [rollout-screen](references/rollout-screen.md): One line decides which releases go on. Drag it across every build you shipped. **When:** You release to a few people first and stop when something breaks.
- [usage-profile-screen](references/usage-profile-screen.md): A year with your agents, by day, by week or all together, and who did the work. **When:** People want to see their own use of agents and models.
- [launch-plan-screen](references/launch-plan-screen.md): A launch as a railway. Steps are stations, agents ride the track and every arrival opens the next stretch. **When:** Steps depend on each other and coding agents do the work.
- [team-screen](references/team-screen.md): The house of a team: its name, who has a key and how good the lock is. **When:** Admins manage people, roles and sign-in rules in one place.
- [tickets-screen](references/tickets-screen.md): Everything people wrote, from everywhere, on one board where each ticket burns a fuse. **When:** A small team answers mail, WhatsApp, Slack and Instagram together.
- [agent-ops-screen](references/agent-ops-screen.md): A shift of agents counted in beads: what went well stacks up, what failed hangs below. **When:** Someone watches several agents in production and has to fix what fails.
- [reach-screen](references/reach-screen.md): Where the time people give you goes, and what comes back. Turn the bands from minutes into money. **When:** A creator or a brand publishes on several apps and earns differently on each.
- [mission-screen](references/mission-screen.md): Every agent on the same clock. Pull it back and the day undoes itself. **When:** Several agents work in parallel and hand results to each other.
- [apps-screen](references/apps-screen.md): The directory of apps, and threads that show which agent touches which one. **When:** People connect the tools their agents use.
- [mail-screen](references/mail-screen.md): A mailbox somebody already went through: what needs you, what is written, what is done. **When:** An agent reads mail before a person does.
- [live-screen](references/live-screen.md): Watch an agent use a browser. Its creature is the pointer, and it steps aside when you take over. **When:** An agent works on websites and someone may need to step in.
- [workbench-screen](references/workbench-screen.md): Talk on one side, watch it happen on the other. The edge between them moves. **When:** A conversation changes something people want to see: a flow, a page, a team at work.
- [flow-screen](references/flow-screen.md): Build a flow with your hands: take a piece, let it go on the canvas and tie it to the next. **When:** People build and test automations themselves.
- [analyst-screen](references/analyst-screen.md): Ask about the numbers and keep the answers worth showing. The report writes itself beside the chat. **When:** People explore data by asking and then have to tell someone.
- [files-screen](references/files-screen.md): Everything people and agents have made, told by day and by who touched it last. **When:** Agents write files next to people.
- [hatch-screen](references/hatch-screen.md): Setting up an assistant feels like raising one. It hatches from what it reads, finds its voice and opens its eyes. **When:** Someone creates the assistant of their company for the first time.
- [setup-screen](references/setup-screen.md): The first minutes in an app, walked together. Every step climbs a bit more of the hill, and the view opens at the top. **When:** New people need a few things ready before the app is useful.
- [home-screen](references/home-screen.md): The first page of the day: what happened, what needs you, and room to ask for more. **When:** It is the landing page of an app where agents work for someone.
- [create-agent-screen](references/create-agent-screen.md): Bringing an agent to life: it watches you while you decide who it is. **When:** Someone creates or personalizes an agent.
- [memory-screen](references/memory-screen.md): Inspect the passage an agent retrieved and control which documents it can use next. **When:** An agent answers questions from a private collection.
- [chat-screen](references/chat-screen.md): A full chat app: history on the side, conversation in the middle, a drawer on phones. **When:** The assistant is the product, or a page of it.
- [settings-screen](references/settings-screen.md): Name, limits and permissions of an agent, with saving and deletion done right. **When:** People configure an agent.
- [runs-screen](references/runs-screen.md): Master-detail workbench for searching, filtering and inspecting live and past agent runs. **When:** People supervise many runs across agents and inspect traces, plans and context.
- [approvals-screen](references/approvals-screen.md): Human-in-the-loop operations screen with live approval queue, decision history and guardrail rules. **When:** A team manages sign-offs across multiple agents and tunes what needs approval.

## Pages

- [assistant-page](references/assistant-page.md): Choose a specialist, switch models and start with a prompt or a connected app. **When:** Your product starts with an open question.
- [launch-page](references/launch-page.md): A product page that lasts one night. It starts under the moon, and scrolling takes you to the morning with the work done. **When:** Presenting an AI product to new people.
- [pricing-page](references/pricing-page.md): Prices by the work people hand over. Moving the amount wakes the agents who would do it. **When:** What people pay depends on how much they use.
- [changelog-page](references/changelog-page.md): What changed, told by who shipped it, with a bookmark where the reader left off. **When:** People come back to see what is new.
- [blueprint-page](references/blueprint-page.md): The first steps as a drawing of a plane. Each one adds a part, and the last one lets it fly. **When:** New people have a few things to do before the product works.
- [brand-page](references/brand-page.md): Brand rules you can touch: pull the logo, copy a color and write with the letters. **When:** Press, partners or your own team use your brand.
- [customers-page](references/customers-page.md): A wall of customers. Press one and it takes room to speak, while the others step aside. **When:** You have six or more customers with something to say.
- [about-page](references/about-page.md): A company told with coins: the people roll in, turn around and take you through the years. **When:** People want to know who is behind the product.
- [contact-letter-page](references/contact-letter-page.md): Contact as a letter. It folds, gets its stamp and flies away while you watch. **When:** People write to you once, and a person will answer.
- [contact-lines-page](references/contact-lines-page.md): Contact as a switchboard. Take the plug to a line, and whoever is there picks up. **When:** There are several ways to reach you, each with its own person.
- [contact-hours-page](references/contact-hours-page.md): Contact as a day. Move the sun and see who is awake to talk with you. **When:** Your team lives in different cities and people book a call.
- [sign-in-page](references/sign-in-page.md): The team at the door. They read the email along with you and close their eyes for the password. **When:** People sign in on a page of their own.
- [ember-page](references/ember-page.md): The page of a product with heat in it: an ember breathes behind the headline while the real thing works in front of it. **When:** Launching a product people understand by watching it work.
- [loom-page](references/loom-page.md): The page of a product for scattered work. A hill of real knitting grows behind what people write, and the same wool runs through the whole page. **When:** Launching something that brings loose work together, for teams.
- [story-page](references/story-page.md): A customer’s story, with one piece of their work carried along by the agents who did it. **When:** A real customer has results you can measure.
- [compare-page](references/compare-page.md): The same job done two ways against one clock that people can wind back and forth. **When:** People are choosing between you and what they do today.
- [waitlist-page](references/waitlist-page.md): Early access to a product. Everyone who waits is a lit window, and joining turns on yours. **When:** The product isn’t open yet and you want to write to people when it is.
- [status-page](references/status-page.md): How every service is doing, as weather. A flat line is a calm day and a gust is a bad one. **When:** People need to know whether a problem is yours or theirs.
- [not-found-page](references/not-found-page.md): A missing page, with somebody already looking for it. **When:** An address leads nowhere.

## Charts

- [line-chart](references/line-chart.md): Lines and areas that flow into their next shape when the data changes, with a crosshair that glides from point to point. **When:** Up to six measures change over time.
- [bar-chart](references/bar-chart.md): Bars that grow, stack, lie down and change places without ever jumping. **When:** Comparing amounts across periods or groups.
- [sparkline](references/sparkline.md): A line the size of a word. It says where something is going and gets out of the way. **When:** A number needs its recent past next to it: in a card, a table or a sentence.
- [donut-chart](references/donut-chart.md): Parts of a whole as rounded arcs. Point at one and the middle tells you how much it is. **When:** Two to six parts of one total.
- [composition-chart](references/composition-chart.md): How the parts of a whole change over time. Leave one out and the rest take its place. **When:** The mix matters more than the total: sources, plans, devices.
- [funnel-chart](references/funnel-chart.md): Where people leave. The curve between two stages is the loss, so the steep ones are where to look. **When:** People go through steps in order: buying, signing up, hiring.
- [treemap](references/treemap.md): Every part takes the room it deserves, next to its own kind. When the numbers change, the tiles move over. **When:** Many parts in a few groups: budgets, portfolios, storage.
- [sankey-chart](references/sankey-chart.md): Where an amount comes from and where it goes. Point at a place and only its currents stay lit. **When:** Something splits and joins on its way: money, energy, visits.
- [bump-chart](references/bump-chart.md): Who overtakes whom. Point at a line to follow it through the others, and press to keep it. **When:** The order matters, not the distance: rankings, leagues, priorities.
- [heat-calendar](references/heat-calendar.md): A season of days at a glance. Drag over a stretch and it tells you what it adds up to. **When:** Two to six months of something that happens daily.
- [dot-histogram](references/dot-histogram.md): A pile with one dot for everything that happened. Drag across it to keep a part, and split it to see when. **When:** How something is spread, and each case counts: daily moves, answer times, ages.
- [status-bar](references/status-bar.md): How a service has been, day by day. The bars rise under the pointer like grass, and the bad days are already marked. **When:** People want to know if they can trust a service.
- [candlestick-chart](references/candlestick-chart.md): Prices that breathe. The last candle stretches as it trades, and the whole chart makes room when the price runs away. **When:** People trade, or watch a price closely.
- [order-book](references/order-book.md): Who wants to buy and who wants to sell, at every price. The depth breathes behind the numbers, so they never move. **When:** People place orders and need to see the other side.
- [volume-profile](references/volume-profile.md): At which prices people agreed. The longest bar is where most of it happened, and the lit ones hold most of the day. **When:** The price where things traded matters more than when.
- [liquidity-heatmap](references/liquidity-heatmap.md): Where the big orders wait. They glow like embers, and the price walks between them. **When:** Showing an amount over price and time, or over any two scales.
- [price-target-fan](references/price-target-fan.md): What a price did, and the three ways it could go. Walk into the future and the fan opens under your finger. **When:** There is a history and a few opinions about the future.
- [returns-calendar](references/returns-calendar.md): Good and bad months, year after year. The stronger the month, the stronger the color, and the year adds them up as money does. **When:** Monthly results over several years, good and bad.

## Glances

- [glance](references/glance.md): One number you can read from across the room, and room for the drawing that explains it. All the others are built on it. **When:** You need a glance that isn’t here yet.
- [commit-glow](references/commit-glow.md): Your last months as a panel of small lights. They wake up under your hand, and a new commit sends a wave through all of them. **When:** Showing that a person or a project is alive.
- [build-strip](references/build-strip.md): A build you can follow without reading the log. The strips light up one by one, and close into a single piece when it is ready. **When:** A build, a deploy or an upload with a known end.
- [ping-line](references/ping-line.md): How fast something answers, as it happens. The line flows to the left without a jump, and its head glows where you are now. **When:** A measure arrives every second or two.
- [water-fill](references/water-fill.md): How much is in, as water that has weight. Drag it and it swings, throws bubbles and takes a moment to calm down. **When:** A goal people fill little by little: water, savings, storage.
- [load-dials](references/load-dials.md): How hard a machine is working. Dials that breathe with it, turn red when it is too much, and tell you what is left when you come close. **When:** One to three things that go from empty to full.
- [branch-bridge](references/branch-bridge.md): A pull request as a way out and a way back. Commits land on the bridge, and pressing the end of it brings them home. **When:** The state of one pull request, in a card or a side panel.
- [pulse-zones](references/pulse-zones.md): A heart that beats at the real pace. Every stretch keeps its lowest and highest, and a pearl shows which zone you are in. **When:** A heart rate, or any pace with zones.
- [flight-arc](references/flight-arc.md): Where the plane is. Take it by the hand and fly ahead to see what time it will be. **When:** One trip from one place to another: a flight, a package, a ride.
- [climb-bars](references/climb-bars.md): The hill behind you, in slices. Run a finger over it and the slices rise to meet you, like grass. **When:** A height, a depth or a sum that grows along the way.
- [run-map](references/run-map.md): The way you ran, drawn as you ran it. Slide over the map and go back to any point: how far, how long, how fast. **When:** A run, a ride or a delivery that is over or still going.
- [degree-bars](references/degree-bars.md): The temperature between the coldest and the warmest of the day. Give it onChange and it turns into a thermostat you slide. **When:** A value between two ends, where warm and cold mean something.
- [sleep-steps](references/sleep-steps.md): A night as steps going down into deep sleep and back up. Walk over it and it tells you where you were at that hour. **When:** Someone goes through a few states over time.

## Motion

- [portrait-kite](references/portrait-kite.md): A portrait that flies. The string pulls, the tail follows, and you can grab it or send it a gust. **When:** You introduce one person: an author, a founder, a speaker.
- [rewrite-text](references/rewrite-text.md): One version of a text becomes the next in front of you, word by word. **When:** An agent rewrites something people already read, so they can see what stayed.
- [drift-list](references/drift-list.md): Items lean into the wind as they change places, land when they arrive and blow away when they leave. **When:** A queue or a ranking changes while people look at it.
- [marker-text](references/marker-text.md): An agent reads with a marker in its hand, stroke by stroke. **When:** Point at the exact words an agent found or doubts.
- [people-row](references/people-row.md): Faces that make room for your hand. The row parts under the cursor like tall grass, and one name follows you along it. **When:** You show who is here: a team, the agents of a project, who liked something.
- [gust-field](references/gust-field.md): Write one line and press Enter: the wind takes it, letter by letter. If something goes wrong, it brings it back. **When:** One field deserves the whole stage: a waiting list, a newsletter, a wish.
- [loose-rows](references/loose-rows.md): Questions in one block. The one you open lets go of the rest, with a little bounce, and they close ranks when it is done. **When:** Questions and answers, settings by topic, details most people skip.
- [scroll-ruler](references/scroll-ruler.md): The scrollbar as a ruler. Its lines swell where you are, a card says what part it is, and you can take it by the hand and go. **When:** A long story, a launch page or a report with clear parts.
- [preview-rail](references/preview-rail.md): A row of small ticks. Move along it and each one shows you where it leads. **When:** Many places to go and little room, such as the edge of a canvas.
- [picture-blinds](references/picture-blinds.md): Pictures as the slats of a blind. The one you touch opens and the others make room. **When:** Showing four to seven places or works with a picture each.
- [kite-gallery](references/kite-gallery.md): A list of big names. The one you point at holds its picture by a string, like a kite. **When:** Showing works, places or people by their name first.
- [pop-dock](references/pop-dock.md): A dock that opens into what you asked for, and changes shape as you go from one to another. **When:** A few quick panels that are always at hand.
- [source-tether](references/source-tether.md): Every claim holds a string to its source. Touch one end and the other answers. **When:** People need to check where each part of an answer came from.
- [page-peel](references/page-peel.md): Two versions stacked like paper. Pull the top sheet away to compare them in the same spot. **When:** Compare a before and an after that share their layout, like a page, a photo or a design.
- [kite-progress](references/kite-progress.md): Progress as a kite on a string. Every step forward lifts it, and a stall lets it sink. **When:** Something long is running and people want to feel its pace.
- [wind-tabs](references/wind-tabs.md): Tabs whose marker fills like a sail, with panels that come in from the side you are heading to. **When:** Two to five views share the same place.
- [fold-away](references/fold-away.md): Folds a card like a letter until nothing is left, and opens the same creases to bring it back. **When:** Something is archived or dismissed and people may want it back.
- [focus-fan](references/focus-fan.md): A hand of cards that lifts your choice to the front. **When:** A handful of visual options deserve a closer look.
- [reasoning-bloom](references/reasoning-bloom.md): A folded flower listens, thinks and speaks with the agent. **When:** A voice or chat session needs an expressive presence.
- [context-fold](references/context-fold.md): Fold the history of a conversation into a single memory. **When:** Explain when older messages become a summary.
- [signal-trace](references/signal-trace.md): Three streams of evidence converge on a single agent. **When:** Show retrieval or handoff activity without inventing progress.
- [shimmer-text](references/shimmer-text.md): A soft light passes over the text while something happens. **When:** Work is in progress and you can say what it is.
- [rolling-number](references/rolling-number.md): Digits roll to their new value. **When:** A number changes while people look at it.
- [text-swap](references/text-swap.md): One label melts into the next, and the width follows. **When:** A short label changes in place, like Save to Saved.
- [smooth-height](references/smooth-height.md): Content changes size and the space around it glides along. **When:** A card gains or loses content.
- [text-reveal](references/text-reveal.md): Words come into focus one by one, once. **When:** The headline of a page.
- [token-stream](references/token-stream.md): Newly streamed text chunks settle softly into focus without disturbing earlier words. **When:** Live assistant prose arrives chunk by chunk.
- [stagger-list](references/stagger-list.md): Calm staggered entrance for steps, search results or cards with a capped total cascade. **When:** A short list enters view and benefits from gentle pacing.

## Interactive

- [mac-desktop](references/mac-desktop.md): A whole Mac on your page. Windows move, fill the screen and pour into the dock, the menu bar works, and Safari opens real pages. **When:** You want to show your app where people use it: a landing page, a demo, a portfolio.
- [live-island](references/live-island.md): What is going on, in one drop of ink. It stretches when you touch it, splits in two when there is more than one thing, and becomes one again when they end. **When:** Things go on while people do something else: a run, a call, a build.
- [safe-dial](references/safe-dial.md): For what should never happen by accident. Turn the dial to each number and let it rest: you feel every notch, hear the bolts, and the door opens. **When:** Something can’t be undone, and rushing is the danger.
- [ipad-home](references/ipad-home.md): A whole iPad on your page. Apps grow out of their icons and go back with a push, two of them share the screen, and it turns on its side. **When:** You want people to touch your app as they would on their sofa: a landing page, a demo, a portfolio.
- [apple-watch](references/apple-watch.md): A watch to wear on your page. The crown turns, the apps float in their hive, and what needs you taps you on the wrist. **When:** Showing what your product does when people are away from the desk: a quick yes, a number, a nudge.
- [limit-notch](references/limit-notch.md): What is left of every AI you pay for, in a tab on the edge. The card glides from one to the next, and its figures turn into the new ones. **When:** People work with several AIs, each one with its own limits.
- [silk-gradient](references/silk-gradient.md): Light on cloth, on the edge of a planet, or in one long stroke, with real grain. It moves so slowly that you notice it later. **When:** A cover, a wallpaper or a card deserves light with character.
- [gradient-shelf](references/gradient-shelf.md): Tall strips of light on a shelf. One opens wide, the rest make room, and every color comes off with a press. **When:** Choosing or showing a palette: a brand page, a theme picker.
- [mac-keyboard](references/mac-keyboard.md): The keyboard of a laptop, key by key. It goes down with yours, lights up under your fingers and sounds like one. **When:** Teaching shortcuts, a typing game, or a field that deserves a stage.
- [mac-mouse](references/mac-mouse.md): The mouse that is all glass. It leans under your finger, clicks on both sides, and light runs under it when you stroke. **When:** It goes next to Mac Keyboard, on a desk people can touch.
- [card-table](references/card-table.md): Cards on a cloth. They fly from the deck, turn over in the air and fan out in your hand; throw one on the pile to play it. **When:** Choosing one thing from a handful should be a pleasure: agents, prompts, plans, prizes.
- [click-wheel](references/click-wheel.md): The player that fits in a pocket. Turn the wheel with your finger, press the middle to go in and Menu to come back. **When:** A short list deserves to be played with, such as agents, songs or places.
- [flap-board](references/flap-board.md): The board of the old stations. Every letter is a pair of flaps that fall until they find the right one. **When:** A few lines that change now and then and people watch from far, such as runs, orders or arrivals.
- [record-deck](references/record-deck.md): A run pressed on vinyl. Let it play, push the record back with your hand or put the needle where you want. **When:** Going back over something that took time, such as a run, a call or a song.
- [touch-feel](references/touch-feel.md): Put it once in your layout, and everything people press answers: a buzz on phones, and a soft click if you want it. **When:** You want your whole app to feel solid under the finger.
- [app-dock](references/app-dock.md): The dock you already know how to use. Apps swell under the pointer, the glass stretches with them, and they hop when they open. **When:** A few apps or places are always one press away.
- [grain-logo](references/grain-logo.md): Logos and words made of grains. A gust takes one apart and leaves the next, and your hand goes through them like through sand. **When:** A few logos or words deserve a moment: an opening, a list of integrations.
- [sail-card](references/sail-card.md): A picture printed on a sail that hangs from two rings. The cursor is the wind, and you can pull it. **When:** One picture deserves to be touched: a cover, a poster or a product.
- [desk-lamp](references/desk-lamp.md): A desk lamp that looks where you look. Its light follows the cursor over whatever you put on the wall. **When:** A short page or a section worth discovering, such as a night mode or an empty state.
- [logo-globe](references/logo-globe.md): Everything you connect, on a globe you can throw. Press one and it comes to the front. **When:** Showing twelve to thirty integrations.
- [loose-logos](references/loose-logos.md): Logos with weight. They fall, roll and pile up, and you can pick one up and throw it. **When:** The end of a page or a playful way to pick a few apps.
- [xray-lens](references/xray-lens.md): A lens over your interface. Through it you see what is behind: the query, the code or the drawing. **When:** Showing where an answer came from, or how something is made.
- [two-way-picture](references/two-way-picture.md): Two pictures under one ribbed lens, like the cards that change when you tilt them. **When:** A before and an after, or two sides of the same idea.
- [vane-field](references/vane-field.md): A field of small weather vanes. The cursor is the wind, and a press sends a gust across. **When:** The background of a short message, a call to action or an empty state.
- [metal-pass](references/metal-pass.md): A pass cut from brushed metal. The light moves with your hand, and it turns over when you press it. **When:** A membership, a ticket or the plan of an account.
- [plane-slide](references/plane-slide.md): Push the paper plane down the runway and it takes off with what you send. **When:** Something that can’t be taken back and deserves a gesture, such as a payment or a mass email.
- [dust-away](references/dust-away.md): Deletes something by turning it into sand that the wind takes. Take it back and every grain returns. **When:** One item is deleted and people can undo it.
- [ui-sound](references/ui-sound.md): More than sixty small sounds for what happens on screen. They are made in the browser, so there are no files to load. **When:** A sound confirms something people did or something that needs them.

## Illustrations

- [illustration-courier](references/illustration-courier.md): A tiny pilot carries a paper plane across the valley. Tap to fly from dusk to dawn. **When:** A message has left the outbox.
- [illustration-beacon](references/illustration-beacon.md): A little jellyfish follows your pointer. Tap to turn its lantern on or off. **When:** Give an idle agent a quiet companion.
- [illustration-garden](references/illustration-garden.md): Each app grows on its own stem. Select a flower to send a signal to the others. **When:** Introduce a handful of connections.
- [illustration-kites](references/illustration-kites.md): An agent flying the apps it holds as kites, at the end of the day. **When:** Introducing integrations, or an empty list of apps.
- [illustration-windmill](references/illustration-windmill.md): A mill whose sails are the models you can choose. **When:** Saying that a product works with many models.
- [illustration-jar](references/illustration-jar.md): What an agent remembers, kept as lights in a jar. Point at one to read it. **When:** Explaining memory, or greeting someone who comes back.
- [illustration-memory](references/illustration-memory.md): Passages from separate documents wind into a single memory. **When:** Introduce a knowledge base or the first import.
- [illustration-approval](references/illustration-approval.md): A request arrives, someone presses the button, the check draws itself. **When:** Explaining that people stay in control.
- [illustration-handoff](references/illustration-handoff.md): One agent passes its work to the next, and the last one finishes it. **When:** Explaining how agents work together.
- [illustration-search](references/illustration-search.md): A lens passes over documents and the right passage lights up. **When:** Explaining search or answers with sources.
- [illustration-checkpoint](references/illustration-checkpoint.md): A wind creature rewinds to a saved snapshot and branches onto a verified path. **When:** Explaining agent checkpoints, rollbacks or safe experimentation.
- [illustration-consensus](references/illustration-consensus.md): Three wind creatures propose in parallel and converge into one verified decision. **When:** Explaining multi-agent consensus or review workflows.
- [illustration](references/illustration.md): The canvas the scenes share, to draw your own in the same style. **When:** You need a scene that isn't here.
- [illustration-drawer](references/illustration-drawer.md): A wooden drawer of folders. Write a name and the right folder comes up, or pull one out by hand. **When:** Explaining that everything is kept in one place and can be found.
- [illustration-wires](references/illustration-wires.md): Papers come down the wires from the apps where they live, with their real logos. Press an app and its paper arrives. **When:** Explaining an import, or what your product connects to.
- [illustration-reader](references/illustration-reader.md): A paper read line by line under an amber ruler. Drag it down and it circles what is wrong, and says why. **When:** Explaining a review, a check or an audit.
- [illustration-stamps](references/illustration-stamps.md): A paper that has to go past every desk. Press a rubber stamp and it comes down and leaves its ink. **When:** Explaining an approval with several people.
- [illustration-versions](references/illustration-versions.md): Two versions of a paper, one over the other. Slide the edge and what changed shows itself. **When:** Explaining versions, quotes or a comparison.
- [illustration-watch](references/illustration-watch.md): A list that keeps an eye on what has to be there. Turn it on and it goes down the rows, one by one. **When:** Explaining alerts, checks or missing requirements.

## Backgrounds

- [pixel-scene](references/pixel-scene.md): The easel under the pixel backgrounds: a closed palette, an ordered dither, layers that slide, and the pace of old films. **When:** You want a pixel scene that isn’t here yet.
- [pixel-peaks](references/pixel-peaks.md): A high lake in the Andes. Clouds pass, the water breaks the mountain in strips, and the llamas eat. **When:** A first screen with room for a headline in the sky.
- [pixel-harbor](references/pixel-harbor.md): A lighthouse at night. The beam goes around, the moon leaves a road on the water, and a boat comes home. **When:** Something that watches, waits or keeps people safe.
- [pixel-city](references/pixel-city.md): A city in the rain. Windows go on and off, the train crosses, and the wet street keeps the lights. **When:** Products that work at night, for shops, kitchens and teams.
- [pixel-pines](references/pixel-pines.md): A clearing between pines. Mist crawls through the trunks, the stream runs, and a deer looks up. **When:** Quiet products: writing, reading, focus.
- [pixel-orbit](references/pixel-orbit.md): A planet with a ring, turning under its own storms while a small ship goes by. **When:** Big ambitions, with the text on the left.
- [pixel-viaduct](references/pixel-viaduct.md): A train over a stone viaduct. Its smoke hangs in the air, and mist fills the valley. **When:** Anything that arrives on time: releases, orders, trips.
