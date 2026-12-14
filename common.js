/* 公共布局：顶部菜单 + 页脚。修改菜单或页脚只需改这一个文件。 */
(function () {
  var SITE_NAME = '哈吉鼠代肝';
  var ORDER_URL = 'https://www.douyin.com/user/MS4wLjABAAAAERfaNl_SHQVWE7IQlpRinvTbTKR7YDsxXZYia14lWQg';
  var PAGES = [
    { file: 'index.html', label: '简介' },
    { file: 'price.html', label: '价格表' },
    { file: 'faq.html', label: '常见问题' }
  ];

  var current = (location.pathname.split('/').pop() || 'index.html').toLowerCase() || 'index.html';

  var links = PAGES.map(function (p) {
    var active = p.file === current ? ' class="active"' : '';
    return '<a href="' + p.file + '"' + active + '>' + p.label + '</a>';
  }).join('');

  var navHost = document.getElementById('site-nav');
  if (navHost) {
    navHost.innerHTML =
      '<nav class="nav">' +
        '<a class="brand" href="index.html"><img src="tx.jpeg" alt="' + SITE_NAME + '头像">' + SITE_NAME + '</a>' +
        '<div class="links">' + links + '</div>' +
        '<a class="nav-cta" href="' + ORDER_URL + '" target="_blank" rel="noopener">约单</a>' +
      '</nav>';
  }

  function renderFooter() {
    var footHost = document.getElementById('site-foot');
    if (!footHost) return;
    footHost.innerHTML =
      '<div class="foot">' +
        '<span>' + SITE_NAME + ' · 三角洲行动</span>' +
        '<span>本页仅展示服务信息，具体内容以私信沟通为准</span>' +
        '<span class="copyright">Copyright © ' + new Date().getFullYear() + ' ' + SITE_NAME + ' 保留所有权利</span>' +
      '</div>';
  }

  if (document.getElementById('site-foot')) {
    renderFooter();
  } else {
    document.addEventListener('DOMContentLoaded', renderFooter);
  }
})();
