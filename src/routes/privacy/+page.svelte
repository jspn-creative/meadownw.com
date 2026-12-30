<script lang="ts">
	import { business } from "#lib/business.js";
	import ContactReveal from "#lib/components/contact-reveal/ContactReveal.svelte";
	import LegalPage from "#lib/legal/LegalPage.svelte";
	import LegalSection from "#lib/legal/LegalSection.svelte";
</script>

<LegalPage title="Privacy policy" description="What personal information {business.name} collects from its clients, how we use it, and who sees it." updated="December 29, 2026">
	{#snippet intro()}
		<p>{business.name} is a real estate business run by a licensed agent and an assistant. It is part of {business.parent}. This policy covers the personal information that our clients give us.</p>
	{/snippet}

	<LegalSection title="What we collect">
		<p>We collect names, phone numbers, email addresses, mailing addresses, and property addresses.</p>
		<p>We also keep details about the homes you buy or sell, and the texts, emails, and notes that we exchange with you.</p>
	</LegalSection>

	<LegalSection title="How we use it">
		<p>We use your information only to work with you on your real estate transaction. For example, we schedule showings, prepare offers, share documents, and coordinate closing.</p>
		<p>We do not use it for advertising.</p>
	</LegalSection>

	<LegalSection title="Text messages">
		<p>We text you only after you give us your mobile number and agree to texts about your transaction, or after you text us first. Reply STOP to opt out or HELP for help. Our <a class="link" href="/sms-terms">SMS terms</a> give the details.</p>
		<p class="font-medium">No mobile information will be shared with third parties or affiliates for marketing or promotional purposes.</p>
		<p>We never sell text messaging opt-in data or consent. We share them with no one except the phone service that delivers our texts.</p>
	</LegalSection>

	<LegalSection title="Who else sees it">
		<p>We share information only when your transaction needs it. For example, we share it with the other agent, a lender, a title or escrow company, or an inspector that you choose.</p>
		<p>The services that keep our client records and run our phone line can use your information only to provide those services.</p>
		<p>We never sell personal information.</p>
	</LegalSection>

	<LegalSection title="Your choices">
		<p>You can ask us to show you, correct, or delete your information. If you ask us to delete it, we still keep the transaction records that real estate law requires us to keep.</p>
	</LegalSection>

	<LegalSection title="This website">
		<p>This website shows our contact details only after Cloudflare Turnstile confirms that a visitor is not an automated program. To do that, Turnstile reads technical details about your browser and your connection.</p>
	</LegalSection>

	<LegalSection title="Changes">
		<p>If we change this policy, we post the new version on this page with a new date.</p>
	</LegalSection>

	<LegalSection title="Contact">
		<p>{business.name}, part of {business.parent}<br />{business.address}</p>
		<ContactReveal theme="light" class="gap-1" />
	</LegalSection>
</LegalPage>
