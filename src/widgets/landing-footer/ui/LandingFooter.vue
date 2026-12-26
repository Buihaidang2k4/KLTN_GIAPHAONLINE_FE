<script setup lang="ts">
import { Facebook, Twitter, Linkedin, Mail, Phone, MapPin } from 'lucide-vue-next';
import { t } from '@/shared/i18n'
</script>

<template>
    <footer class="main-footer">

        <!-- nền trang trí -->
        <div class="footer-bg footer-bg-left"></div>
        <div class="footer-bg footer-bg-right"></div>

        <div class="container">

            <!-- line trang trí -->
            <div class="footer-top-line">
                <span></span>
                <div class="footer-badge">GiaPhaOnline</div>
                <span></span>
            </div>

            <div class="footer-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr] gap-8 lg:gap-8 mb-10">

                <!-- INFO -->
                <div class="footer-info">
                    <h3 class="logo-text">{{ t('headerFamilyTree.familyTree') }}<span>Online</span></h3>

                    <p>
                        {{ t('landingFooter.preserveYourRootsStrengthenFamily') }}
                    </p>

                    <div class="social-links">
                        <span class="social-icon" aria-hidden="true">
                            <Facebook :size="18" />
                        </span>

                        <span class="social-icon" aria-hidden="true">
                            <Twitter :size="18" />
                        </span>

                        <span class="social-icon" aria-hidden="true">
                            <Linkedin :size="18" />
                        </span>
                    </div>
                </div>

                <!-- FEATURES -->
                <div class="footer-links">
                    <h4>{{ t('nav.features') }}</h4>

                    <ul>
                        <li><router-link to="/">{{ t('nav.home') }}</router-link></li>
                        <li><router-link to="/#feature">{{ t('nav.features') }}</router-link></li>
                        <li><router-link to="/#price">{{ t('nav.pricing') }}</router-link></li>
                        <li><router-link to="/articles">{{ t('nav.posts') }}</router-link></li>
                    </ul>
                </div>

                <!-- DISCOVER -->
                <div class="footer-links">
                    <h4>{{ t('landingFooter.explore') }}</h4>

                    <ul>
                        <li><router-link to="/#about">{{ t('landingFooter.aboutUs') }}</router-link></li>
                        <li><router-link to="/#cta">{{ t('landingFooter.suggestions') }}</router-link></li>
                        <li><router-link to="/login">{{ t('nav.login') }}</router-link></li>
                        <li><router-link to="/register">{{ t('nav.register') }}</router-link></li>
                    </ul>
                </div>

                <!-- CONTACT -->
                <div class="footer-contact">
                    <h4>{{ t('nav.contact') }}</h4>

                    <div class="contact-item">
                        <Mail :size="18" />
                        <span>contact@giaphaonline.com</span>
                    </div>

                    <div class="contact-item">
                        <Phone :size="18" />
                        <span>0123 456 789</span>
                    </div>

                    <div class="contact-item">
                        <MapPin :size="18" />
                        <span>{{ t('familyPaymentDetails.vietnam') }}</span>
                    </div>

                </div>

            </div>

            <div class="footer-bottom">
                <p>{{ t('landingFooter.text2026GiaPhaOnlineAll') }}</p>
            </div>

        </div>

    </footer>
</template>

<style scoped>
.main-footer {
    position: relative;
    background: #0f0f0f;
    color: #eae7df;
    padding: 4rem 0 1.5rem;
    border-top: 1px solid rgba(212, 180, 107, 0.2);
    overflow: hidden;
}

.footer-bg {
    position: absolute;
    border-radius: 50%;
    filter: blur(120px);
    opacity: 0.08;
    pointer-events: none;
}

.footer-bg-left {
    width: 300px;
    height: 300px;
    background: #c8a968;
    top: -80px;
    left: -120px;
}

.footer-bg-right {
    width: 360px;
    height: 360px;
    background: #6e8f7a;
    bottom: -120px;
    right: -100px;
}

.container {
    max-width: 1280px;
    margin: auto;
    padding: 0 1.5rem;
    position: relative;
    z-index: 2;
}

.footer-top-line {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 2.5rem;
}

.footer-top-line span {
    flex: 1;
    height: 1px;
    background: linear-gradient(to right, transparent, #c8a968, transparent);
}

.footer-badge {
    padding: .4rem 1rem;
    border: 1px solid rgba(200, 169, 104, .5);
    border-radius: 999px;
    color: #c8a968;
    font-size: .8rem;
    letter-spacing: .2em;
    text-transform: uppercase;
}

.footer-grid {
    margin-bottom: 2.5rem;
}

.logo-text {
    font-size: 1.7rem;
    font-weight: 800;
    margin-bottom: 1rem;
}

@media (min-width: 640px) {
    .logo-text {
        font-size: 2rem;
    }
}

.logo-text span {
    color: #c8a968;
}

.footer-info p {
    line-height: 1.7;
    opacity: .8;
    max-width: 420px;
}

.footer-links h4,
.footer-contact h4 {
    font-size: 1.1rem;
    margin-bottom: 1.2rem;
    position: relative;
    padding-bottom: .6rem;
}

.footer-links h4::after,
.footer-contact h4::after {
    content: "";
    position: absolute;
    bottom: 0;
    left: 0;
    width: 40px;
    height: 2px;
    background: #c8a968;
}

.footer-links ul {
    list-style: none;
    padding: 0;
    margin: 0;
}

.footer-links li {
    margin-bottom: .9rem;
}

.footer-links a {
    text-decoration: none;
    color: #ddd;
    opacity: .8;
    transition: .3s;
}

.footer-links a:hover {
    color: #c8a968;
    transform: translateX(4px);
}

.footer-contact {
    display: flex;
    flex-direction: column;
}

.contact-item {
    display: flex;
    gap: .6rem;
    margin-bottom: .9rem;
    opacity: .85;
}

.contact-item :deep(svg) {
    color: #c8a968;
}

.social-links {
    display: flex;
    gap: .8rem;
    margin-top: 1.4rem;
}

.social-icon {
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(200, 169, 104, 0.3);
    transition: .3s;
}

.social-icon:hover {
    background: #c8a968;
    color: #000;
    transform: translateY(-4px);
}

.footer-bottom {
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    padding-top: 1.2rem;
    text-align: center;
    font-size: .9rem;
    opacity: .6;
}
</style>