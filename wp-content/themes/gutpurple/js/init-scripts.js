// ================= RELOAD STYLES =================
function reloadGutenbergStyles() {
    const styles = [
        '/wp-includes/css/dist/block-library/style.min.css',
        '/wp-includes/css/dist/block-library/theme.min.css'
    ];

    styles.forEach(href => {
        if (!document.querySelector(`link[href*="${href}"]`)) {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = href;
            document.head.appendChild(link);
        }
    });
}

// ================= INIT =================
function initFrontend() {

    initTabs();
    initCptSlider();
    initToggleBlocks();
    initSmoothScroll();
    initArrowUp();
    initToggle();
    //initFancybox();
    //initSmoothScroll();

    //initMenu();
    //initDropdowns();
    //initNumbers();
    //initSwiper();
    //initFaq();

}

// ================= TABS =================
function initTabs(root = document) {

    const sections = root.querySelectorAll('.tabs-section'); // обёртка для каждого блока

    sections.forEach(section => {

        const tabsWrapper = section.querySelector('.tabs');
        const tabsContainer = section.querySelector('.tabs-content');

        if (!tabsWrapper || !tabsContainer) return;

        const tabs = tabsWrapper.querySelectorAll('.tab');
        const blocks = tabsContainer.querySelectorAll('.content-block');

        tabs.forEach(tab => {

            if (tab.dataset.init) return;
            tab.dataset.init = "1";

            tab.addEventListener('click', () => {

                const targetId = tab.dataset.tab;

                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                blocks.forEach(b => {
                    b.classList.toggle('active', b.id === targetId);
                });

            });
        });

    });
}

function initCptSlider() {
    const blocks = document.querySelectorAll('.wp-block-my-custom-blocks-cpt-slider');

    blocks.forEach(block => {

        const tabs = block.querySelectorAll('.category-tab');
        const sliders = block.querySelectorAll('.cpt-slider');

        if (!tabs.length || !sliders.length) return;

        let swipers = [];

        // 🔹 Инициализация всех слайдеров
        sliders.forEach((slider, index) => {

            const instance = new Swiper(slider, {
                slidesPerView: 1.2,
                spaceBetween: 10,
                loop: false,

                navigation: {
                    nextEl: slider.querySelector('.swiper-button-next'),
                    prevEl: slider.querySelector('.swiper-button-prev'),
                },

                pagination: {
                    el: slider.querySelector('.swiper-pagination'),
                    clickable: true,
                },

                breakpoints: {
                    768: { slidesPerView: 2 },
                    1024: { slidesPerView: 4 }
                }
            });

            swipers.push(instance);
        });

        // 🔹 Показываем первый слайдер и активный таб
        if (sliders.length && tabs.length) {
            sliders.forEach((slider, index) => {
                if (index === 0) {
                    slider.classList.add('active-slider');
                    slider.classList.remove('hidden-slider');
                } else {
                    slider.classList.remove('active-slider');
                    slider.classList.add('hidden-slider');
                }
            });

            tabs[0].classList.add('active');
        }

        // 🔹 Клик по табу
        tabs.forEach(tab => {
            tab.addEventListener('click', function () {

                const term = this.dataset.term;

                // активный таб
                tabs.forEach(t => t.classList.remove('active'));
                this.classList.add('active');

                sliders.forEach((slider, index) => {
                    if (slider.dataset.term == term) {
                        slider.classList.add('active-slider');
                        slider.classList.remove('hidden-slider');

                        setTimeout(() => {
                            if (swipers[index]) swipers[index].update();
                        }, 50);

                    } else {
                        slider.classList.remove('active-slider');
                        slider.classList.add('hidden-slider');
                    }
                });
            });
        });

    });
}

function initToggleBlocks() {
    document.querySelectorAll('.toggle-block').forEach(block => {
        if (block.dataset.init) return;
        block.dataset.init = "1";

        const items = block.querySelectorAll('.toggle-block__item');

        if (items.length === 1) {
            // Если только один элемент — показываем его и выходим
            items[0].classList.add('is-visible');
            return;
        }

        if (items.length === 0) return; // нет элементов — ничего не делаем

        let currentIndex = 1;

        const iconMore = `<!-- SVG тут -->`;

        const btnMore = document.createElement('button');
        btnMore.className = 'toggle-block__more';
        btnMore.innerHTML = iconMore + '<span>Смотреть ещё</span>';

        const btnLess = document.createElement('button');
        btnLess.className = 'toggle-block__less';
        btnLess.textContent = 'Свернуть';
        btnLess.style.display = 'none';

        // начальное состояние
        items.forEach((item, index) => {
            if (index === 0) item.classList.add('is-visible');
        });

        // кнопка сначала после первого элемента
        items[0].after(btnMore);
        block.appendChild(btnLess);

        btnMore.addEventListener('click', () => {
            if (currentIndex < items.length) {
                const item = items[currentIndex];
                item.classList.add('is-visible');

                // перемещаем кнопку после последнего открытого блока
                item.after(btnMore);
                currentIndex++;
            }

            if (currentIndex >= items.length) {
                btnMore.style.display = 'none';
                btnLess.style.display = '';
            }
        });

        btnLess.addEventListener('click', () => {
            items.forEach((item, index) => {
                if (index !== 0) item.classList.remove('is-visible');
            });

            currentIndex = 1;

            // возвращаем кнопку на место
            items[0].after(btnMore);
            btnMore.style.display = '';
            btnLess.style.display = 'none';

            items[0].scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
}

function initSmoothScroll(root = document) {

    const links = root.querySelectorAll('a[href^="#"]');

    links.forEach(link => {

        // защита от повторной инициализации
        if (link.dataset.scrollInit) return;
        link.dataset.scrollInit = "1";

        link.addEventListener("click", function (e) {
            e.preventDefault();

            const href = this.getAttribute("href");
            if (!href || href === "#") return;

            smoothScrollToElement(href, 800);
        });
    });
}

function smoothScrollToElement(selector, duration = 700) {
    const target = document.querySelector(selector);
    if (!target) return;

    document.documentElement.style.scrollBehavior = "auto";

    const element = document.scrollingElement || document.documentElement;
    const start = element.scrollTop;
    const targetTop = target.getBoundingClientRect().top + start - 160;
    const change = targetTop - start;
    const startTime = performance.now();

    function easeInOutQuad(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }

    function animateScroll(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeInOutQuad(progress);

        element.scrollTop = start + change * eased;

        if (elapsed < duration) {
            requestAnimationFrame(animateScroll);
        } else {
            document.documentElement.style.scrollBehavior = "";
        }
    }

    requestAnimationFrame(animateScroll);
}

function initArrowUp(root = document) {
    const upArrow = root.querySelector('.arrow-up');
    if (!upArrow) return;

    if (upArrow.dataset.init) return;
    upArrow.dataset.init = "1";

    upArrow.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            upArrow.classList.add('show');
        } else {
            upArrow.classList.remove('show');
        }
    });
}

function initToggle() {

    if (document.body.dataset.menuInit) return;
    document.body.dataset.menuInit = "1";

    const body = document.body;
    const menu = document.querySelector('.mobile-menu');
    const burger = document.querySelector('.menu-toggle');

    document.addEventListener('click', function (e) {
        if (!menu || !burger) return;

        if (e.target.closest('.menu-toggle')) {
            e.stopPropagation();
            burger.classList.toggle('active');
            menu.classList.toggle('active');
            body.classList.toggle('_fixed');
            return;
        }

        if (e.target.closest('.mobile-menu .main-navigation a')) {
            burger.classList.remove('active');
            menu.classList.remove('active');
            body.classList.remove('_fixed');
            return;
        }

        if (!e.target.closest('.mobile-menu')) {
            burger.classList.remove('active');
            menu.classList.remove('active');
            body.classList.remove('_fixed');
        }
    });
}

// ================= START =================
document.addEventListener('DOMContentLoaded', initFrontend);

// важно для AJAX
window.initFrontend = initFrontend;

// ================= DEBUG =================
window.debugStyles = function () {

    const styles = [...document.styleSheets];

    const result = styles.map((sheet, index) => {
        let href = sheet.href || 'INLINE STYLE';

        let rulesCount = null;

        try {
            rulesCount = sheet.cssRules ? sheet.cssRules.length : 0;
        } catch (e) {
            rulesCount = 'NO ACCESS (CORS)';
        }

        return {
            index,
            href,
            rules: rulesCount
        };
    });

    console.table(result);
    return result;
};