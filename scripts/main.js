const scene = document.querySelector('.island-scene');
const navLinks = document.querySelectorAll('.nav-link');
const noticeTitle = document.querySelector('#construction-title');
const panelCopy = document.querySelector('#panel-copy');
const currentYear = document.querySelector('#current-year');

const panelText = {
  home: {
    title: '施工中……',
    copy: '小鸟们正在搬运木牌、修补码头、整理日记本。很快就能开放啦。',
  },
  about: {
    title: '关于这座小岛',
    copy: '这里会放生活记录、学习笔记、灵感碎片，还有一些被海风吹来的奇思妙想。',
  },
  diary: {
    title: '日记本正在晒太阳',
    copy: '第一批日记会先以静态列表出现，之后迁移到 Astro 时再变成 Markdown 内容集合。',
  },
  gallery: {
    title: '相册还在冲洗',
    copy: '这里会放小岛草图、照片、手绘素材和一些柔软的视觉练习。',
  },
  message: {
    title: '留言板施工中',
    copy: '留言系统后面再接入。现在先把木牌钉牢，把欢迎语写清楚。',
  },
};

function setActivePanel(panelName) {
  const nextPanel = panelText[panelName] ?? panelText.home;

  navLinks.forEach((link) => {
    const isActive = link.dataset.panel === panelName;
    link.classList.toggle('is-active', isActive);
    link.setAttribute('aria-pressed', String(isActive));
  });

  noticeTitle.textContent = nextPanel.title;
  panelCopy.textContent = nextPanel.copy;
}

navLinks.forEach((link) => {
  link.setAttribute('aria-pressed', String(link.classList.contains('is-active')));
  link.addEventListener('click', () => setActivePanel(link.dataset.panel));
});

if (scene) {
  scene.addEventListener('mousemove', (event) => {
    const bounds = scene.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    scene.style.setProperty('--parallax-x', `${(x * 12).toFixed(2)}px`);
    scene.style.setProperty('--parallax-y', `${(y * 8).toFixed(2)}px`);
  });

  scene.addEventListener('mouseleave', () => {
    scene.style.setProperty('--parallax-x', '0px');
    scene.style.setProperty('--parallax-y', '0px');
  });
}

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

