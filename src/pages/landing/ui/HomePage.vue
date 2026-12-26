<script setup lang="ts">
import About from '@/widgets/landing-about/ui/LandingAbout.vue';
import Banner from '@/widgets/landing-hero/ui/LandingHero.vue';
import CTA from '@/widgets/landing-cta/ui/LandingCta.vue';
import Features from '@/widgets/landing-features/ui/LandingFeatures.vue';
import Reviews from '@/widgets/landing-reviews/ui/LandingReviews.vue';
import Pricing from '@/widgets/landing-pricing/ui/Pricing.vue';
import { usePageMeta } from '@/shared/composables/usePageMeta';
import { t } from '@/shared/i18n';

usePageMeta({
  title: t('meta.homeTitle'),
  description: t('meta.homeDescription'),
})
</script>

<template>
    <div class="bg-surface-muted min-h-screen text-ink bg-hero">

        <div id="banner">
            <Banner />
        </div>

        <div id="feature">
            <Features />
        </div>

        <div id="price">
            <Pricing />
        </div>

        <div id="about">
            <About />
        </div>
        <div id="reviews">
            <Reviews />
        </div>
        <div id="cta">
            <CTA />
        </div>
    </div>
</template>

