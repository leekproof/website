<script lang="ts">
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';

	const quotes = [
		'im a developer',
		'aka a goofy guy',
		'weeeeeeeeeeeeee',
		'knock knock.',
		'tech neeeerd',
		'404: quote not found',
		'this is a quote',
		'i give up',
		'2+2 = 5',
		'FEDORA LINUX user ☝️🤓',
		'aka a student',
		'aka an exception(e)'
	];

	const socials = [
		{ label: 'gh', href: 'https://github.com/leekproof' },
		{ label: 'bsky', href: 'https://bsky.app/profile/maniksharma.xyz' },
		{ label: 'yt', href: 'https://youtube.com/@leekproof' },
		{ label: 'ig', href: 'https://instagram.com/leek.proof' },
		{ label: 'mail', href: 'mailto:headhoncho@maniksharma.xyz' },
		{ label: 'in', href: 'https://linkedin.com/codewizardmanik' },
		{ label: 'vncl', href: 'https://vncl.xyz' },
		{ label: 'links', href: 'https://linkped.maniksharma.xyz' }
	];

	let quote = $state(quotes[0]);

	onMount(() => {
		let previous = 0;

		const interval = setInterval(() => {
			let next: number;

			do {
				next = Math.floor(Math.random() * quotes.length);
			} while (next === previous);

			previous = next;
			quote = quotes[next];
		}, 3500);

		return () => clearInterval(interval);
	});
</script>

<svelte:head>
	<title>Manik Sharma</title>
	<meta name="theme-color" content="#000000" />
	<meta name="description" content="Projects, experiments and other things by Manik Sharma." />
	<link
		href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<main>
	<div class="content">
		<a class="logo" href="/home">
			<img src="/logotype.png" alt="Manik Sharma" />
		</a>

		<nav>
			<a href="/about">about</a>
			<a href="/projects">projects</a>
			<a href="/blog">blog</a>
			<a href="/sillies">sillies</a>
		</nav>

		<div class="quote">
			{#key quote}
				<span in:fade={{ duration: 350 }} out:fade={{ duration: 200 }}>
					{quote}
				</span>
			{/key}
		</div>

		<div class="socials">
			{#each socials as social}
				<a href={social.href} target="_blank" rel="noreferrer">
					{social.label}
				</a>
			{/each}
		</div>
	</div>
</main>

<style>
	main {
		min-height: 100svh;
		width: 100%;
		display: grid;
		place-items: center;
		padding: 32px 24px;
		background: transparent;
		color: #f2ecce;
		font-family: 'Funnel Display', sans-serif;
		animation: appear 900ms ease both;
	}

	.content {
		width: 100%;
		max-width: 360px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 36px;
	}

	.logo {
		width: min(55%, 210px);
		display: block;
	}

	.logo img {
		width: 100%;
		display: block;
		object-fit: contain;
	}

	nav {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 17px;
	}

	nav a {
		color: #f2ecce;
		text-decoration: none;
		font-size: 21px;
		letter-spacing: 0.025em;
		transition: color 200ms ease;
	}

	nav a:hover {
		color: #16e16e;
	}

	.quote {
		min-height: 40px;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 7px 20px 9px;
		border-radius: 999px;
		background: #1b1b1b;
		color: #ff69b4;
		font-family: 'Instrument Serif', serif;
		font-size: 20px;
		font-style: italic;
		text-align: center;
	}

	.quote span {
		display: inline-block;
	}

	.socials {
		display: flex;
		justify-content: center;
		flex-wrap: wrap;
		gap: 16px 21px;
		max-width: 300px;
	}

	.socials a {
		color: rgba(242, 236, 206, 0.65);
		font-size: 13px;
		text-decoration: none;
		letter-spacing: 0.06em;
		transition: color 200ms ease;
	}

	.socials a:hover {
		color: #16e16e;
	}

	@keyframes appear {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		* {
			animation-duration: 0.01ms !important;
			transition-duration: 0.01ms !important;
		}
	}
</style>
