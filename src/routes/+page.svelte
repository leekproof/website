<script lang="ts">
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';

	type Topic = {
		label: string;
		color: string;
	};

	type Project = {
		title: string;
		description: string;
		image: string;
		href: string;
		color: string;
		topics: Topic[];
	};

	const palette = {
		green: '#16e16e',
		teal: '#53cbb5',
		pink: '#ff694b',
		cream: '#f2ecce'
	};

	const projects: Project[] = [
		{
			title: 'tenantApp',
			description:
				'This was built for Cyfernode 2026. This project is a tenant management application that allows landlords to manage their properties and tenants efficiently. Tenants can also use this app to rent properties. We also have a feature called shareSpace, which is similar to AirBNB.',
			image: '/projects/tenantApp.png',
			href: 'https://github.com/techsyndicate/Buildout_Cyfernode26',
			color: palette.green,
			topics: [
				{ label: 'Svelte', color: palette.green },
				{ label: 'Team project', color: palette.teal },
				{ label: 'Backend', color: palette.pink },
				{ label: 'Property tech', color: palette.green }
			]
		},
		{
			title: 'GateAway',
			description:
				'This was made for Syntax 2026. This project is a tourist ticket and guide application that allows tourists to book tickets for various tourist attractions and also provides them with a guide throughout history.',
			image: '/projects/GateAway.png',
			href: 'https://github.com/techsyndicate/syntax-hack-26',
			color: palette.pink,
			topics: [
				{ label: 'Svelte', color: palette.green },
				{ label: 'Tourism', color: palette.teal },
				{ label: 'Hackathon', color: palette.pink },
				{ label: 'Web app', color: palette.green }
			]
		},
		{
			title: 'bouncey!',
			description: 'A physics ball game in python.',
			image: '/projects/bouncey.png',
			href: 'https://github.com/leekproof/bouncey',
			color: palette.green,
			topics: [
				{ label: 'Python', color: palette.green },
				{ label: 'Physics', color: palette.teal },
				{ label: 'Game', color: palette.pink }
			]
		},
		{
			title: 'Vera AI',
			description:
				'Vera AI is an AI that answers a question in detail using either provided sources or online sources. It then makes a detailed report and presents it in a PDF format. Made using Svelte, SvelteKit, FastAPI, Python and Ollama (on device).',
			image: '/projects/VeraAI.png',
			href: 'https://github.com/leekproof/VeraAI-CC',
			color: palette.teal,
			topics: [
				{ label: 'AI', color: palette.pink },
				{ label: 'Python', color: palette.green },
				{ label: 'SvelteKit', color: palette.teal },
				{ label: 'Ollama', color: palette.green }
			]
		},
		{
			title: 'tool-llm (MODEL X)',
			description:
				"An attempt to build a useful little AI system on a zero budget. Doesn't work very well yet, but it is a start.",
			image: '/projects/tool-llm.png',
			href: 'https://github.com/leekproof/tool-llm',
			color: palette.green,
			topics: [
				{ label: 'AI', color: palette.pink },
				{ label: 'LLMs', color: palette.teal },
				{ label: 'Experiment', color: palette.green },
				{ label: 'Python', color: palette.green }
			]
		}
	];

	const quotes = [
		'im a developer',
		'aka a goofy guy',
		'weeeeeeeeeeeeee',
		'knock knock.',
		'tech neeeerd',
		'404: quote not found',
		'this is a quote',
		'this is another quote',
		'i give up',
		'2+2 = 5',
		'FEDORA LINUX user ☝️🤓',
		'i dont know how to code help',
		'aka a developer',
		'aka a student',
		'aka a.. what?',
		'aka a neeeeeeeeeeeerd',
		'aka an exception(e)'
	];

	let currentIndex = $state(0);
	let loaded = $state(false);
	let fullscreen = $state(false);

	let cursorX = $state(0);
	let cursorY = $state(0);
	let cursorVisible = $state(false);

	let dragging = $state(false);
	let quote = $state(quotes[0]);

	let dragStartX = 0;
	let dragPointerId: number | null = null;
	let didDrag = false;
	let lastQuoteIndex = 0;

	let wheelLocked = false;
	let wheelTimer: ReturnType<typeof setTimeout>;

	let stageEl: HTMLElement;
	let idleTimer: ReturnType<typeof setTimeout>;
	let introTimer: ReturnType<typeof setTimeout>;

	const currentProject = $derived(projects[currentIndex]);

	const socials = [
		{ label: 'github', href: 'https://github.com/leekproof' },
		{ label: 'youtube', href: 'https://youtube.com/@leekproof' },
		{ label: 'instagram', href: 'https://instagram.com/leek.proof' },
		{ label: 'email', href: 'mailto:headhoncho@maniksharma.xyz' },
		{ label: 'linkedin', href: 'https://linkedin.com/codewizardmanik' },
		{ label: 'vncl', href: 'https://vncl.xyz' },
		{ label: 'links', href: 'https://linkped.maniksharma.xyz' }
	];

	const song = {
		title: 'runaway',
		artist: 'kanye west',
		track: 'https://open.spotify.com/track/3DK6m7It6Pw857FcQftMds',
		artistLink: 'https://open.spotify.com/artist/2eZZVwzCJsugkoiKUlMls9',
		cover: '/runaway.jpg'
	};

	onMount(() => {
		introTimer = setTimeout(() => {
			loaded = true;
		}, 1500);

		const quoteInterval = setInterval(() => {
			let nextIndex: number;

			do {
				nextIndex = Math.floor(Math.random() * quotes.length);
			} while (nextIndex === lastQuoteIndex);

			lastQuoteIndex = nextIndex;
			quote = quotes[nextIndex];
		}, 3500);

		return () => {
			clearTimeout(introTimer);
			clearTimeout(idleTimer);
			clearTimeout(wheelTimer);
			clearInterval(quoteInterval);
		};
	});

	function changeProject(index: number) {
		currentIndex = (index + projects.length) % projects.length;
	}

	function openProject() {
		window.location.href = currentProject.href;
	}

	function movePointer(event: PointerEvent) {
		if (event.pointerType === 'touch') return;

		const target = event.target as HTMLElement;

		if (
			target.closest(
				'.pagination, .project-topics, .logo, .top-nav, .song-widget, .socials, .bottom-quote'
			)
		) {
			return;
		}

		const rect = stageEl.getBoundingClientRect();

		cursorX = event.clientX;
		cursorY = event.clientY;
		cursorVisible = true;

		const x = event.clientX - rect.left;
		const y = event.clientY - rect.top;

		const inCentralArea =
			x > rect.width * 0.08 &&
			x < rect.width * 0.92 &&
			y > rect.height * 0.12 &&
			y < rect.height * 0.9;

		if (inCentralArea) {
			fullscreen = true;
			clearTimeout(idleTimer);

			idleTimer = setTimeout(() => {
				fullscreen = false;
				cursorVisible = false;
			}, 1100);
		}
	}

	function leaveStage() {
		clearTimeout(idleTimer);
		fullscreen = false;
		cursorVisible = false;
	}

	function startDrag(event: PointerEvent) {
		if (event.pointerType === 'mouse' && event.button !== 0) return;

		dragging = true;
		didDrag = false;
		dragStartX = event.clientX;
		dragPointerId = event.pointerId;

		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	}

	function endDrag(event: PointerEvent) {
		if (!dragging || event.pointerId !== dragPointerId) return;

		const delta = event.clientX - dragStartX;

		if (Math.abs(delta) > 45) {
			didDrag = true;
			changeProject(currentIndex + (delta < 0 ? 1 : -1));
		}

		dragging = false;
		dragPointerId = null;
	}

	function handleImageClick() {
		if (didDrag) {
			didDrag = false;
			return;
		}

		openProject();
	}

	function handleWheel(event: WheelEvent) {
		if (Math.abs(event.deltaY) < 10 || wheelLocked) return;

		wheelLocked = true;

		changeProject(currentIndex + (event.deltaY > 0 ? 1 : -1));

		clearTimeout(wheelTimer);
		wheelTimer = setTimeout(() => {
			wheelLocked = false;
		}, 450);
	}

	function handleTouchProject() {
		fullscreen = !fullscreen;
		cursorVisible = false;
	}

	function leaveMobileProject() {
		fullscreen = false;
	}
</script>

<svelte:head>
	<title>this is the website of manik sharma. quote: {quote}</title>
	<meta name="description" content="Projects, experiments and other things by Manik Sharma." />
	<meta name="theme-color" content="#000000" />

	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<main
	class:fullscreen
	class:loaded
	bind:this={stageEl}
	onpointermove={movePointer}
	onpointerleave={leaveStage}
	onwheel={handleWheel}
>
	<!-- PROJECT IMAGE -->
	<div class="image-stage">
		{#each projects as project, i}
			<div
				class="project-image"
				class:visible={i === currentIndex}
				style={`background-image: url("${project.image}")`}
				aria-hidden="true"
			></div>
		{/each}

		<div class="image-overlay"></div>
	</div>

	<!-- LOGO -->
	<a class="logo" href="/" aria-label="Home">
		<img src="/logotype.png" alt="Manik Sharma" />
	</a>

	<!-- INTRO -->
	{#if !loaded}
		<div class="intro">
			<div class="intro-ring"></div>
			<img src="/logotype.png" alt="Manik Sharma" />
		</div>
	{/if}

	<!-- NAVIGATION -->
	<nav class="top-nav" aria-label="Main navigation">
		<a href="/about">About</a>
		<a href="/projects">Projects</a>
		<a href="/blog">Blog</a>
		<a href="/sillies">Sillies</a>
	</nav>

	<!-- SONG -->
	<div class="song-widget">
		<a
			class="song-cover-link"
			href={song.track}
			target="_blank"
			rel="noreferrer"
			aria-label="Listen to Runaway on Spotify"
		>
			<img class="song-cover" src={song.cover} alt="Runaway cover art" />
		</a>

		<div class="song-info">
			<span class="song-label">goated song:</span>
			<a class="song-title" href={song.track} target="_blank" rel="noreferrer">
				{song.title}
			</a>
			<a class="song-artist" href={song.artistLink} target="_blank" rel="noreferrer">
				{song.artist}
			</a>
		</div>
	</div>

	<!-- BOTTOM QUOTE -->
	<div class="bottom-quote">
		{#key quote}
			<span in:fade={{ duration: 500 }} out:fade={{ duration: 250 }}>
				{quote}
			</span>
		{/key}
	</div>

	<!-- SOCIAL LINKS -->
	<div class="socials">
		{#each socials as social}
			<a href={social.href} target="_blank" rel="noreferrer">
				{social.label}
			</a>
		{/each}
	</div>

	<!-- PROJECT TOPICS -->
	<div class="project-topics" aria-label="Project technologies and topics">
		{#each currentProject.topics as topic}
			<span class="topic-pill" style={`--topic-color:${topic.color}`}>
				{topic.label}
			</span>
		{/each}
	</div>

	<!-- PAGINATION -->
	<div class="pagination" aria-label="Choose project">
		<span class="pagination-count">
			{String(currentIndex + 1).padStart(2, '0')}
			<span class="pagination-divider">/</span>
			{String(projects.length).padStart(2, '0')}
		</span>

		<div class="dots">
			{#each projects as project, i}
				<button
					class:active={i === currentIndex}
					aria-label={`Show ${project.title}`}
					aria-current={i === currentIndex ? 'true' : undefined}
					onclick={() => changeProject(i)}
				></button>
			{/each}
		</div>
	</div>

	<!-- CURSOR PROJECT INFO -->
	{#if cursorVisible && fullscreen}
		<a
			class="project-cursor"
			href={currentProject.href}
			style={`left:${cursorX}px; top:${cursorY}px; --project-color:${currentProject.color}`}
		>
			<span class="cursor-eyebrow">selected project ↗</span>
			<span class="cursor-title">{currentProject.title}</span>
			<span class="cursor-description">{currentProject.description}</span>
		</a>
	{/if}

	<!-- MOBILE PROJECT INFO -->
	<button class="mobile-project-info" onclick={handleTouchProject} aria-expanded={fullscreen}>
		<span>{currentProject.title}</span>
		<span>{fullscreen ? '−' : '↗'}</span>
	</button>

	{#if fullscreen}
		<div class="mobile-description">
			{currentProject.description}
			<a href={currentProject.href} target="_blank" rel="noreferrer">Explore ↗</a>
			<button onclick={leaveMobileProject}>Close</button>
		</div>
	{/if}

	<!-- IMAGE CLICK / DRAG SURFACE -->
	<div
		class="drag-surface"
		onpointerdown={startDrag}
		onpointerup={endDrag}
		onpointercancel={endDrag}
		onclick={handleImageClick}
		aria-label={`Open ${currentProject.title}; drag to browse projects`}
	></div>
</main>

<style>
	:global(*) {
		box-sizing: border-box;
	}

	:global(html),
	:global(body) {
		margin: 0;
		width: 100%;
		min-height: 100%;
		background: transparent;
		overflow: hidden;
	}

	main {
		--green: #16e16e;
		--teal: #53cbb5;
		--pink: #ff69b4;
		--cream: #f2ecce;

		position: relative;
		width: 100%;
		height: 100svh;
		min-height: 500px;
		overflow: hidden;
		isolation: isolate;
		user-select: none;
		cursor: crosshair;
	}

	/* IMAGE */

	.image-stage {
		position: absolute;
		inset: 15% 4% 13%;
		z-index: 1;
		overflow: hidden;
		border-radius: 22px;
		background: #111;
		pointer-events: none;
		transition:
			inset 1000ms cubic-bezier(0.2, 0.8, 0.2, 1),
			border-radius 1000ms cubic-bezier(0.2, 0.8, 0.2, 1);
	}

	.project-image {
		position: absolute;
		inset: 0;
		opacity: 0;
		background-color: #111;
		background-position: center;
		background-size: cover;
		background-repeat: no-repeat;
		transform: scale(1.045);
		filter: saturate(0.82) contrast(1.05);
		transition:
			opacity 750ms ease,
			transform 1800ms cubic-bezier(0.2, 0.8, 0.2, 1),
			filter 800ms ease;
	}

	.project-image.visible {
		opacity: 1;
		transform: scale(1);
	}

	.fullscreen .image-stage {
		inset: 2.5% 2%;
		border-radius: 25px;
	}

	.fullscreen .project-image {
		filter: saturate(1.05) contrast(1.1);
		transform: scale(1.025);
	}

	.fullscreen .project-image.visible {
		transform: scale(1);
	}

	.image-overlay {
		position: absolute;
		inset: 0;
		z-index: 2;
		background: linear-gradient(
			180deg,
			rgba(0, 0, 0, 0.12),
			transparent 28%,
			transparent 68%,
			rgba(0, 0, 0, 0.35)
		);
		opacity: 0.7;
		transition: opacity 700ms ease;
	}

	.fullscreen .image-overlay {
		opacity: 1;
	}

	/* LOGO */

	.logo {
		position: absolute;
		z-index: 30;
		top: 0%;
		left: 0%;
		width: 5%;
		max-width: 190px;
		min-width: 100px;
		display: block;
		opacity: 0;
		transform: translateY(-12px) scale(0.96);
		transition:
			top 1000ms cubic-bezier(0.2, 0.8, 0.2, 1),
			left 1000ms cubic-bezier(0.2, 0.8, 0.2, 1),
			width 1000ms cubic-bezier(0.2, 0.8, 0.2, 1),
			opacity 600ms ease,
			transform 1000ms cubic-bezier(0.2, 0.8, 0.2, 1);
	}

	.loaded .logo {
		opacity: 1;
		transform: translateY(0) scale(1);
	}

	.logo img {
		width: 100%;
		display: block;
		object-fit: contain;
	}

	.fullscreen .logo {
		top: 2.5%;
		left: 2.5%;
		width: 10%;
		max-width: 130px;
		min-width: 80px;
	}

	/* INTRO */

	.intro {
		position: absolute;
		inset: 0;
		z-index: 100;
		display: grid;
		place-items: center;
		background: #000;
		animation: intro-out 450ms ease 1.2s forwards;
		pointer-events: none;
	}

	.intro img {
		width: min(32vw, 220px);
		max-height: 100px;
		object-fit: contain;
		z-index: 2;
		animation: logo-arrive 1.4s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
	}

	.intro-ring {
		position: absolute;
		width: 180px;
		height: 180px;
		border-radius: 50%;
		border: 2px solid rgba(22, 225, 110, 0.12);
		border-top-color: var(--green);
		border-right-color: var(--green);
		animation: ring-spin 1.2s ease-in-out forwards;
	}

	@keyframes ring-spin {
		to {
			transform: rotate(360deg);
			border-color: var(--green);
		}
	}

	@keyframes logo-arrive {
		0% {
			transform: scale(0.8);
			opacity: 0;
		}
		35% {
			transform: scale(1);
			opacity: 1;
		}
		100% {
			transform: scale(0.9);
			opacity: 1;
		}
	}

	@keyframes intro-out {
		to {
			opacity: 0;
			visibility: hidden;
		}
	}

	/* NAVIGATION */

	.top-nav {
		position: absolute;
		z-index: 10;
		top: 5%;
		right: 4%;
		display: flex;
		gap: clamp(14px, 2.5vw, 36px);
		align-items: center;
		font-size: 11px;
		letter-spacing: 0.09em;
		color: var(--cream);
		transition:
			opacity 350ms ease,
			transform 500ms ease,
			visibility 350ms;
	}

	.top-nav a,
	.socials a {
		transition: color 180ms ease;
	}

	.top-nav {
		font-size: 13px;
	}

	.top-nav a:hover,
	.socials a:hover {
		color: var(--green);
	}

	/* SONG */

	.song-widget {
		position: absolute;
		z-index: 10;
		bottom: 4.5%;
		left: 3.5%;
		display: flex;
		align-items: center;
		gap: 11px;
		transition:
			opacity 350ms ease,
			transform 500ms ease,
			visibility 350ms;
	}

	.song-cover-link {
		width: 45px;
		height: 45px;
		flex-shrink: 0;
		display: block;
		overflow: hidden;
		background: linear-gradient(135deg, var(--green), var(--teal), var(--pink));
	}

	.song-cover {
		width: 100%;
		height: 100%;
		display: block;
		object-fit: cover;
	}

	.song-info {
		display: flex;
		flex-direction: column;
		min-width: 100px;
	}

	.song-label {
		font-size: 15px;
		color: var(--green);
	}

	.song-title {
		font-size: 13px;
		color: var(--green);
		text-decoration: underline;
	}

	.song-artist {
		font-size: 12px;
		color: var(--pink);
		text-decoration: underline;
	}

	.song-title:hover,
	.song-artist:hover {
		font-weight: bold;
	}

	/* BOTTOM QUOTE */

	.bottom-quote {
		position: absolute;
		font-weight: bold;
		z-index: 10;
		left: 50%;
		bottom: 5%;
		transform: translateX(-50%);
		width: min(35%, 430px);
		text-align: center;
		pointer-events: none;
		transition:
			opacity 350ms ease,
			transform 500ms ease,
			visibility 350ms;
		color: var(--cream);
	}

	.bottom-quote span {
		display: inline-block;
		padding: 7px 16px 9px;
		border-radius: 999px;
		background: #1b1b1b;
		color: var(--pink);
		font-family: 'Instrument Serif', serif;
		font-size: 20px;
		font-style: italic;
		font-weight: 400;
	}

	/* SOCIALS */

	.socials {
		position: absolute;
		z-index: 10;
		right: 3.5%;
		bottom: 5%;
		display: flex;
		gap: 14px;
		align-items: center;
		letter-spacing: 0.08em;
		color: var(--cream);
		transition:
			opacity 350ms ease,
			transform 500ms ease,
			visibility 350ms;
		font-size: 12px;
	}

	/* PROJECT TOPICS */

	.project-topics {
		position: absolute;
		z-index: 10;
		left: 6%;
		bottom: 16%;
		display: flex;
		flex-wrap: wrap;
		gap: 7px;
		max-width: 65%;
		transition:
			opacity 350ms ease,
			transform 500ms ease,
			visibility 350ms;
	}

	.topic-pill {
		padding: 5px 11px;
		border: 1px solid color-mix(in srgb, var(--topic-color) 65%, transparent);
		border-radius: 999px;
		background: color-mix(in srgb, var(--topic-color) 13%, rgba(0, 0, 0, 0.65));
		color: var(--topic-color);
		font-size: 10px;
		line-height: 1;
		letter-spacing: 0.015em;
		backdrop-filter: blur(8px);
		white-space: nowrap;
	}

	/* PAGINATION */

	.pagination {
		position: absolute;
		z-index: 12;
		right: 6%;
		bottom: 15.5%;
		display: flex;
		flex-direction: column;
		gap: 9px;
		align-items: flex-end;
		transition:
			opacity 350ms ease,
			transform 500ms ease,
			visibility 350ms;
	}

	.pagination-count {
		font-size: 10px;
		letter-spacing: 0.12em;
		color: var(--cream);
	}

	.pagination-divider {
		color: var(--teal);
		padding: 0 5px;
	}

	.dots {
		display: flex;
		gap: 8px;
		align-items: center;
	}

	.dots button {
		width: 6px;
		height: 6px;
		padding: 0;
		border: 0;
		border-radius: 20px;
		background: rgba(242, 236, 206, 0.4);
		cursor: pointer;
		transition:
			width 300ms ease,
			background 300ms ease;
	}

	.dots button.active {
		width: 23px;
		background: var(--green);
	}

	/* CURSOR PROJECT INFO */

	.project-cursor {
		position: fixed;
		z-index: 50;
		display: flex;
		flex-direction: column;
		gap: 6px;
		width: 250px;
		padding: 16px;
		background: rgba(0, 0, 0, 0.8);
		border: 1px solid rgba(242, 236, 206, 0.22);
		border-radius: 10px;
		backdrop-filter: blur(15px);
		pointer-events: auto;
		transform: translate(18px, 18px);
		animation: cursor-in 250ms ease both;
		transition: border-color 300ms ease;
		cursor: pointer;
	}

	.project-cursor:hover {
		border-color: var(--project-color);
	}

	.cursor-eyebrow {
		font-size: 12px;
		letter-spacing: 0.1em;
		color: var(--project-color);
	}

	.cursor-title {
		font-size: 25px;
		line-height: 1;
		color: var(--cream);
	}

	.cursor-description {
		font-size: 12px;
		line-height: 1.5;
		color: rgba(242, 236, 206, 0.7);
	}

	@keyframes cursor-in {
		from {
			opacity: 0;
			transform: translate(18px, 28px) scale(0.95);
		}
		to {
			opacity: 1;
			transform: translate(18px, 18px) scale(1);
		}
	}

	/* DRAG / CLICK SURFACE */

	.drag-surface {
		position: absolute;
		z-index: 5;
		left: 4%;
		right: 4%;
		top: 15%;
		bottom: 13%;
		border-radius: 22px;
		cursor: grab;
		touch-action: pan-y;
	}

	.drag-surface:active {
		cursor: grabbing;
	}

	.fullscreen .drag-surface {
		inset: 2.5% 2%;
		border-radius: 25px;
	}

	/* FULLSCREEN */

	.fullscreen .top-nav,
	.fullscreen .song-widget,
	.fullscreen .bottom-quote,
	.fullscreen .socials,
	.fullscreen .project-topics,
	.fullscreen .pagination {
		opacity: 0;
		visibility: hidden;
		transform: translateY(12px);
		pointer-events: none;
	}

	/* MOBILE */

	.mobile-project-info,
	.mobile-description {
		display: none;
	}

	@media (max-width: 700px) {
		main {
			min-height: 100svh;
		}

		.image-stage {
			inset: 17% 4% 17%;
			border-radius: 16px;
		}

		.fullscreen .image-stage {
			inset: 3% 2%;
			border-radius: 18px;
		}

		.logo {
			top: -10%;
			left: -10%;
			width: 25%;
		}

		.fullscreen .logo {
			top: 2%;
			left: 3%;
			width: 22%;
		}
		.top-nav {
			top: 5%;
			right: 4%;
			gap: 10px;
			font-size: 10px;
		}

		.top-nav a:nth-child(n + 3) {
			display: none;
		}

		.song-widget {
			left: 4%;
			bottom: 4%;
			gap: 8px;
		}

		.song-cover-link {
			width: 36px;
			height: 36px;
		}

		.song-info {
			min-width: 75px;
		}

		.song-title {
			font-size: 11px;
		}

		.song-artist {
			font-size: 9px;
		}

		.spotify-link {
			width: 25px;
			height: 25px;
		}

		.bottom-quote {
			bottom: 10%;
			width: 38%;
		}

		.bottom-quote span {
			font-size: 14px;
		}

		.socials {
			right: 4%;
			bottom: 4%;
			width: 42%;
			justify-content: flex-end;
			flex-wrap: wrap;
			gap: 7px 11px;
			font-size: 12px;
		}

		.project-topics {
			left: 7%;
			right: 7%;
			bottom: 20%;
			max-width: 86%;
			gap: 6px;
		}

		.topic-pill {
			padding: 5px 9px;
			font-size: 9px;
		}

		.pagination {
			right: 7%;
			bottom: 18%;
		}

		.drag-surface {
			left: 4%;
			right: 4%;
			top: 17%;
			bottom: 17%;
		}

		.project-cursor {
			display: none;
		}

		.mobile-project-info {
			position: absolute;
			z-index: 40;
			left: 7%;
			top: 30%;
			display: flex;
			align-items: center;
			gap: 14px;
			padding: 10px 14px;
			border: 1px solid rgba(242, 236, 206, 0.5);
			border-radius: 999px;
			background: rgba(0, 0, 0, 0.7);
			color: var(--cream);
			font-size: 12px;
			cursor: pointer;
		}

		.mobile-description {
			position: absolute;
			z-index: 40;
			left: 7%;
			right: 7%;
			bottom: 20%;
			display: flex;
			flex-direction: column;
			gap: 12px;
			padding: 16px;
			border: 1px solid rgba(242, 236, 206, 0.2);
			border-radius: 12px;
			background: rgba(0, 0, 0, 0.82);
			backdrop-filter: blur(15px);
			font-size: 13px;
			line-height: 1.5;
			color: var(--cream);
		}

		.mobile-description a {
			color: var(--green);
		}

		.mobile-description button {
			align-self: flex-start;
			padding: 5px 12px;
			border: 1px solid rgba(242, 236, 206, 0.35);
			border-radius: 999px;
			background: transparent;
			color: var(--cream);
		}

		.fullscreen .top-nav,
		.fullscreen .song-widget,
		.fullscreen .bottom-quote,
		.fullscreen .socials,
		.fullscreen .project-topics,
		.fullscreen .pagination {
			opacity: 0;
			visibility: hidden;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		*,
		*::before,
		*::after {
			animation-duration: 0.01ms !important;
			transition-duration: 0.01ms !important;
		}
	}
</style>
