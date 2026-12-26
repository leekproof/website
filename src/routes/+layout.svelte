
<script lang="ts">
	import { browser } from '$app/environment';
	import './layout.css';
	import Cursor from '$lib/Cursor.svelte';
	import ColorBends from '$lib/components/ColorBends.svelte';
	import favicon from '$lib/assets/favicon.svg';
	import inactiveFavicon from '$lib/assets/inactive.svg';
	import { onMount } from 'svelte';
	import { page } from '$app/state';

	let { children } = $props();

	const isRoot = $derived(page.url.pathname === '/');
	const isHome = $derived(page.url.pathname === '/home');

	const isAbout = $derived(page.url.pathname === '/about');
	const isProjects = $derived(page.url.pathname === '/projects');
	const isBlog = $derived(page.url.pathname === '/blog');
	const isSilly = $derived(page.url.pathname === '/webrings');
	const isMisc = $derived(page.url.pathname === '/misc');

	const isMinimalPage = $derived(isRoot);

	const marqueeText = $derived.by(() => {
		if (isAbout) {
			return 'ABOUT ME • ABOUT ME ✦ ABOUT ME • '.repeat(16);
		} else if (isProjects) {
			return 'PROJECTS • PROJECTS ✦ PROJECTS • '.repeat(16);
		} else if (isBlog) {
			return 'BLOG • BLOG ✦ BLOG • '.repeat(16);
		} else if (isSilly) {
			return 'WEBRINGS • WEBRINGS ✦ WEBRINGS • '.repeat(16);
		} else if (isMisc) {
			return 'MISCELLANEOUS • MISCELLANEOUS ✦ MISCELLANEOUS • '.repeat(16);
		}

		return 'MANIK SHARMA • MANIK SHARMA ✦ MANIK SHARMA • '.repeat(16);
	});

	let leftOffset = $state(0);
	let rightOffset = $state(0);
	let isResetting = $state(false);
	let isPaused = $state(false);

	const NORMAL_SPEED = 0.6;
	const MAX_RESET_SPEED = 35;
	const RESET_RAMP_RATIO = 0.2;

	let resetSpeed = NORMAL_SPEED;
	let resetRampDuration = 0;
	let resetElapsed = 0;

	let pageEnteredAt = Date.now();

	let lastPath = page.url.pathname;
	let isMounted = false;

	let resetTimeout: ReturnType<typeof setTimeout>;
	let faviconTimeout: ReturnType<typeof setTimeout>;

	function updateFavicon() {
		clearTimeout(faviconTimeout);

		if (document.visibilityState === 'visible') {
			document.querySelector<HTMLLinkElement>('link[rel="icon"]')!.href = favicon;
		} else {
			faviconTimeout = setTimeout(() => {
				if (document.visibilityState === 'hidden') {
					document.querySelector<HTMLLinkElement>('link[rel="icon"]')!.href =
						inactiveFavicon;
				}
			}, 500);
		}
	}

	$effect(() => {
		if (!browser) return;

		updateFavicon();
		document.addEventListener('visibilitychange', updateFavicon);

		return () => {
			clearTimeout(faviconTimeout);
			document.removeEventListener('visibilitychange', updateFavicon);
		};
	});

	$effect(() => {
		const currentPath = page.url.pathname;

		if (isMounted && currentPath !== lastPath) {
			const timeSpent = Date.now() - pageEnteredAt;

			lastPath = currentPath;
			pageEnteredAt = Date.now();

			clearTimeout(resetTimeout);

			if (!isMinimalPage) {
				isPaused = false;
				isResetting = true;

				resetSpeed = NORMAL_SPEED;
				resetElapsed = 0;
				resetRampDuration = (timeSpent / 1000) * RESET_RAMP_RATIO;
			} else {
				leftOffset = 0;
				rightOffset = 0;
				isResetting = false;
				isPaused = false;

				resetSpeed = NORMAL_SPEED;
				resetElapsed = 0;
				resetRampDuration = 0;
			}
		}
	});

	onMount(() => {
		isMounted = true;
		pageEnteredAt = Date.now();

		let animationFrameId: number;
		let lastFrame = 0;

		function updateMarquee(now: number) {
			const deltaTime = lastFrame
				? Math.min((now - lastFrame) / 1000, 0.05)
				: 0;

			lastFrame = now;

			if (!isMinimalPage) {
				if (isResetting) {
					resetElapsed += deltaTime;

					const progress =
						resetRampDuration > 0
							? Math.min(resetElapsed / resetRampDuration, 1)
							: 1;

					resetSpeed =
						NORMAL_SPEED + (MAX_RESET_SPEED - NORMAL_SPEED) * progress;

					leftOffset += resetSpeed * deltaTime * 60;
					rightOffset += resetSpeed * deltaTime * 60;

					if (leftOffset >= 0 && rightOffset >= 0) {
						leftOffset = 0;
						rightOffset = 0;

						isResetting = false;
						isPaused = true;
						resetSpeed = NORMAL_SPEED;

						resetTimeout = setTimeout(() => {
							isPaused = false;
						}, 250);
					}
				} else if (!isPaused) {
					leftOffset -= NORMAL_SPEED;
					rightOffset -= NORMAL_SPEED;
				}
			}

			animationFrameId = requestAnimationFrame(updateMarquee);
		}

		animationFrameId = requestAnimationFrame(updateMarquee);

		return () => {
			cancelAnimationFrame(animationFrameId);
			clearTimeout(resetTimeout);
			clearTimeout(faviconTimeout);
		};
	});
</script>


<svelte:head>
	<link rel="icon" href={favicon} />

	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />

	<link
		href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@300;400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div
	class="relative w-screen min-h-screen bg-black font-['Funnel_Display'] selection:bg-[#16e16e] selection:text-black"
	class:explorables-page={isMinimalPage}
	class:h-screen={!isMinimalPage}
	class:overflow-hidden={!isMinimalPage}
	class:text-white={!isMinimalPage}
>
	{#if !isMinimalPage}
		<!-- BACKGROUND -->
		<div class="fixed inset-0 z-0 opacity-40">
			<ColorBends colors={['#16e16e']} noise={0.2} transparent={false} intensity={2} />
		</div>

		<!-- LEFT MARQUEE -->
		<aside
			class="pointer-events-none fixed bottom-0 left-6 top-0 z-50 hidden w-12 flex-col items-center overflow-hidden border-x border-white/30 bg-black select-none md:flex"
		>
			<div
				class="absolute flex flex-col items-center whitespace-nowrap will-change-transform"
				style="transform: translateY({leftOffset}px);"
			>
				{#each Array(4) as _, i}
					<div
						class="flex flex-col items-center py-2 text-lg font-bold tracking-widest text-white md:text-xl [writing-mode:vertical-rl]"
						class:pointer-events-auto={i === 0}
						aria-hidden={i !== 0}
						data-cursor={i === 0 ? 'hehe my website yes yes how grand' : undefined}
					>
						{marqueeText}
					</div>
				{/each}
			</div>
		</aside>

		<!-- RIGHT MARQUEE -->
		<aside
			class="pointer-events-none fixed bottom-0 right-6 top-0 z-50 hidden w-12 flex-col items-center overflow-hidden border-x border-white/30 bg-black select-none md:flex"
		>
			<div
				class="absolute flex flex-col items-center whitespace-nowrap will-change-transform"
				style="transform: translateY({rightOffset}px);"
			>
				{#each Array(4) as _, i}
					<div
						class="flex flex-col items-center py-2 text-lg font-bold tracking-widest text-white md:text-xl [writing-mode:vertical-rl] rotate-180"
						class:pointer-events-auto={i === 0}
						aria-hidden={i !== 0}
						data-cursor={i === 0 ? 'here too' : undefined}
					>
						{marqueeText}
					</div>
				{/each}
			</div>
		</aside>

		<!-- CUSTOM CURSOR -->
		<Cursor />
	{/if}

	<!-- CONTENT -->
	<div
		class="relative z-10 w-full"
		class:h-full={!isMinimalPage}
		class:px-6={!isMinimalPage}
		class:md:px-28={!isMinimalPage}
	>
		{@render children()}
	</div>
</div>

<style>
	.explorables-page {
		width: 100%;
		min-height: 100vh;
		height: auto;
		overflow: visible;
		background: transparent;
		color: inherit;
	}

	.explorables-page,
	.explorables-page * {
		cursor: auto !important;
	}
</style>
