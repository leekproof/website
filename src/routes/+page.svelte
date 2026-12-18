<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';

	onMount(() => {
		const isMobile = window.matchMedia('(max-width: 700px)').matches;

		const timer = setTimeout(() => {
			goto(isMobile ? '/mhome' : '/home');
		}, 1700);

		return () => clearTimeout(timer);
	});
</script>

<svelte:head>
	<title>Loading — Manik Sharma</title>
	<meta name="theme-color" content="#000000" />
</svelte:head>

<main>
	<div class="intro-ring"></div>
	<img src="/logotype.png" alt="Manik Sharma" />
</main>

<style>
	main {
		position: fixed;
		inset: 0;
		display: grid;
		place-items: center;
		background: #000;
		overflow: hidden;
	}

	img {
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
		border-top-color: #16e16e;
		border-right-color: #16e16e;
		animation: ring-spin 1.2s ease-in-out forwards;
	}

	@keyframes ring-spin {
		to {
			transform: rotate(360deg);
			border-color: #16e16e;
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

	@media (prefers-reduced-motion: reduce) {
		* {
			animation-duration: 0.01ms !important;
		}
	}
</style>
