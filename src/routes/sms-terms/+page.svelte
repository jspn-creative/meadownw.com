<script lang="ts">
	import { business } from "#lib/business.js";
	import ContactReveal from "#lib/components/contact-reveal/ContactReveal.svelte";
	import LegalPage from "#lib/legal/LegalPage.svelte";
	import LegalSection from "#lib/legal/LegalSection.svelte";
</script>

<LegalPage title="SMS terms" description="How {business.name} texts its clients, and how to opt out or get help." updated="December 29, 2026">
	{#snippet intro()}
		<p>{business.name} texts its own clients one to one about buying and selling homes: showing times, offers, documents, and closing steps. We send no marketing texts and no bulk texts.</p>
	{/snippet}

	<LegalSection title="How you opt in">
		<p>You give us your mobile number and agree to receive texts on our client intake form or in person. You can also text our business number first.</p>
		<p>You do not need to agree to texts to work with us.</p>
	</LegalSection>

	<LegalSection title="Message frequency">
		<p>Message frequency varies with your transaction.</p>
	</LegalSection>

	<LegalSection title="Cost">
		<p>Message and data rates may apply. Your mobile plan sets those rates. We charge nothing for texts.</p>
	</LegalSection>

	<LegalSection title="Opt out">
		<p>Reply STOP to opt out at any time. After that, we send no more texts to that number unless you opt in again.</p>
	</LegalSection>

	<LegalSection title="Help">
		<p>Reply HELP for help, or call or email us:</p>
		<ContactReveal theme="light" class="gap-1" />
	</LegalSection>

	<LegalSection title="Delivery">
		<p>Carriers are not liable for delayed or undelivered messages.</p>
	</LegalSection>

	<LegalSection title="Privacy">
		<p>No mobile information will be shared with third parties or affiliates for marketing or promotional purposes.</p>
		<p>Our <a class="link" href="/privacy">privacy policy</a> explains what we collect and how we use it.</p>
	</LegalSection>
</LegalPage>
