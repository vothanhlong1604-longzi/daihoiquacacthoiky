
// --- STATE MANAGEMENT ---
let currentCongressIndex = 0;
let currentChartMode = 'members'; // 'members' or 'delegates'
let isMusicPlaying = false;
let ytPlayer = null;      // YouTube IFrame Player instance
let ytPlayerReady = false; // Whether YT Player has loaded

// --- DOM ELEMENTS ---
const audioToggleBtn = document.getElementById('audio-toggle');
const themeToggleBtn = document.getElementById('theme-toggle');
const congressGrid = document.getElementById('congress-grid');

// Detail Overlay DOMs
const detailOverlay = document.getElementById('detail-overlay');
const detailOverlayCloseBackdrop = document.getElementById('detail-overlay-close-backdrop');
const closeOverlayBtn = document.getElementById('close-overlay-btn');
const detailHeroImg = document.getElementById('detail-hero-img');
const detailRoman = document.getElementById('detail-roman');
const detailTitle = document.getElementById('detail-title');
const detailSubtitle = document.getElementById('detail-subtitle');
const infoYear = document.getElementById('info-year');
const infoLocation = document.getElementById('info-location');
const infoDelegates = document.getElementById('info-delegates');
const infoMembers = document.getElementById('info-members');
const infoLeader = document.getElementById('info-leader');
const detailContext = document.getElementById('detail-context');
const detailGoals = document.getElementById('detail-goals');
const detailCoreIssues = document.getElementById('detail-core-issues');

// Navigation Buttons inside Detail
const navBtnPrev = document.getElementById('nav-btn-prev');
const navBtnNext = document.getElementById('nav-btn-next');
const navBtnHome = document.getElementById('nav-btn-home');
const navPrevName = document.getElementById('nav-prev-name');
const navNextName = document.getElementById('nav-next-name');

// --- CHART DATA PREPARATION ---
const chartData = {
  members: {
    values: [600, 760000, 500000, 1550000, 1720000, 1900000, 2150000, 2130000, 2470000, 3100000, 3600000, 4500000, 5100000, 5500000],
    labels: ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV"],
    years: ["1935", "1951", "1960", "1976", "1982", "1986", "1991", "1996", "2001", "2006", "2011", "2016", "2021", "2026"],
    analysis: "Từ con số khoảng 600 đảng viên buổi sơ khai vào năm 1935 khi Đại hội I được tổ chức bí mật tại Ma Cao, dưới sự dẫn dắt tài tình của Đảng, hệ thống tổ chức đã không ngừng lớn mạnh. Đến thềm Đại hội XIV (2026), toàn quốc đã có gần 5,5 triệu đảng viên, khẳng định niềm tin tuyệt đối của quần chúng nhân dân vào sứ mệnh lịch sử vẻ vang của Đảng.",
    growth: "9.100x",
    maxLabel: "Gần 5,5 triệu (ĐH XIV)"
  },
  delegates: {
    values: [13, 211, 576, 1008, 1033, 1129, 1176, 1198, 1168, 1176, 1377, 1510, 1587, 1600],
    labels: ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV"],
    years: ["1935", "1951", "1960", "1976", "1982", "1986", "1991", "1996", "2001", "2006", "2011", "2016", "2021", "2026"],
    analysis: "Số lượng đại biểu đại diện tham dự qua các kỳ Đại hội phản ánh trung thực quy mô phát triển cơ cấu tổ chức và tính chất dân chủ, rộng mở của Đảng. Từ 13 đại biểu ban đầu đại diện cho vài trăm đảng viên bí mật, các kỳ Đại hội gần đây luôn quy tụ hàng ngàn đại biểu ưu tú từ khắp mọi miền Tổ quốc và các lĩnh vực công tác.",
    growth: "123x",
    maxLabel: "Dự kiến mở rộng (ĐH XIV)"
  }
};

// --- INITIALIZE HOME GRID ---
function renderHomeGrid() {
  congressGrid.innerHTML = '';
  
  congressData.forEach((congress, index) => {
    const card = document.createElement('div');
    // Thêm reveal-on-scroll và hiệu ứng stagger xen kẽ
    const staggerClass = `reveal-stagger-${(index % 4) + 1}`;
    card.className = `congress-card reveal-on-scroll ${staggerClass} ${congress.theme || 'theme-gold'}`;
    card.style.animationDelay = `${index * 0.05}s`;
    
    // Abstract brief impact text for cards
    let cardDesc = congress.context;
    if (congress.id === 6) cardDesc = "Kỳ Đại hội mở đầu thời kỳ ĐỔI MỚI toàn diện đất nước, thay đổi vận mệnh dân tộc.";
    if (congress.id === 13) cardDesc = "Khơi dậy mạnh mẽ khát vọng phát triển đất nước phồn vinh, hạnh phúc.";
    
    const yearMatch = congress.year.match(/\d{4}/);
    const yearText = yearMatch ? yearMatch[0] : "";
    
    // Lấy ảnh nền cho khối block
    const cardBgImage = congress.iosData ? congress.iosData.coverImage : (congress.image || (congress.gallery && congress.gallery.length > 0 ? congress.gallery[0].image : ''));
    
    card.innerHTML = `
      <div class="card-bg-wrapper">
          <div class="card-bg-img" id="card-img-${index}" style="background-image: url('${cardBgImage}')"></div>
          <div class="card-glass-overlay"></div>
      </div>
      <div class="card-roman">${congress.roman}</div>
      <div class="timeline-dot"><span class="dot-year">${yearText}</span></div>
      <div class="card-date-tag">${congress.year}</div>
      <h3 class="card-title">${congress.name}</h3>
      <p class="card-desc">${cardDesc}</p>
      <div class="card-action-link">
        Khám phá chi tiết <span>→</span>
      </div>
    `;
    
    card.addEventListener('click', () => {
      const clickedImg = document.getElementById('card-img-' + index);
      if (clickedImg) {
        // Lấy tọa độ của ảnh đang click
        const rect = clickedImg.getBoundingClientRect();
        
        // Tạo clone để diễn hoạt
        const clone = document.createElement('div');
        clone.className = 'zoom-transition-clone';
        clone.style.position = 'fixed';
        clone.style.top = rect.top + 'px';
        clone.style.left = rect.left + 'px';
        clone.style.width = rect.width + 'px';
        clone.style.height = rect.height + 'px';
        clone.style.backgroundImage = clickedImg.style.backgroundImage;
        clone.style.backgroundSize = 'cover';
        clone.style.backgroundPosition = 'center';
        clone.style.borderRadius = '36px';
        clone.style.zIndex = '99999';
        // Đường cong chuyển động chuẩn iOS (Expo Ease Out)
        clone.style.transition = 'all 0.75s cubic-bezier(0.16, 1, 0.3, 1)';
        clone.style.willChange = 'top, left, width, height, border-radius';
        document.body.appendChild(clone);
        
        // Mở detail overlay nhưng giữ độ trong suốt ban đầu
        detailOverlay.style.opacity = '0';
        detailOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Đợi 1 frame để trình duyệt nhận diện CSS ban đầu
        requestAnimationFrame(() => {
          // Bung ảnh lên full màn hình phần đầu (header)
          clone.style.top = '0px';
          clone.style.left = '0px';
          clone.style.width = '100vw';
          clone.style.height = '100vh';
          clone.style.borderRadius = '0px';
          
          // Sau khi ảnh bắt đầu bung, từ từ hiện overlay chi tiết với tốc độ mượt hơn
          setTimeout(() => {
            detailOverlay.style.transition = 'opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
            detailOverlay.style.opacity = '1';
          }, 150);
        });
        
        // Khi hiệu ứng kết thúc, xóa clone
        setTimeout(() => {
          openDetail(index);
          clone.remove();
          detailOverlay.style.opacity = '';
          detailOverlay.style.transition = '';
        }, 750);
      } else {
        openDetail(index);
      }
    });
    
    congressGrid.appendChild(card);
  });
}

// --- OPEN / RENDER DETAIL VIEW ---
function openDetail(index) {
  currentCongressIndex = index;
  const data = congressData[index];
  
  // Set theme color class dynamically
  detailOverlay.className = 'detail-overlay';
  if (data.theme) {
    detailOverlay.classList.add(data.theme);
  }
  
  const detailHero = document.querySelector('.detail-hero');
  const detailGrid = document.querySelector('.detail-grid');
  const existingIos = document.querySelector('.ios-style-container');
  if (existingIos) existingIos.remove();

  if (index >= 0 && data.iosData) {
    if (detailHero) detailHero.style.display = 'none';
    if (detailGrid) detailGrid.style.display = 'none';
    
    const ios = data.iosData;
    const iosContainer = document.createElement('div');
    iosContainer.className = 'ios-style-container';
    
    let bentoHtml = '';
    ios.bento.forEach(b => {
      // Use image if provided, otherwise fallback to icon
      const visualHtml = b.image 
        ? `<img class="ios-card-img" src="${b.image}" alt="${b.title}">`
        : `<div class="ios-card-icon">${b.icon}</div>`;
        
      bentoHtml += `
        <div class="ios-bento-card reveal-ios">
            ${visualHtml}
            <h3 class="ios-card-title">${b.title}</h3>
            <p class="ios-card-desc">${b.desc}</p>
        </div>
      `;
    });

    let evaluationHtml = '';
    if (ios.evaluation) {
      evaluationHtml = `
      <div class="ios-style-core">
          <h2 class="ios-section-title">${ios.evaluation.title}</h2>
          <div class="ios-bento-grid" style="grid-template-columns: 1fr;">
              ${ios.evaluation.items.map(item => `
                <div class="ios-bento-card reveal-ios" style="border-left: 4px solid ${item.type === 'limitation' ? 'var(--flag-red)' : 'var(--accent-color)'};">
                    <h3 class="ios-card-title">${item.title}</h3>
                    <p class="ios-card-desc" style="font-size: 1.1rem; line-height: 1.6;">${item.desc}</p>
                </div>
              `).join('')}
          </div>
      </div>
      `;
    }

    iosContainer.innerHTML = `
      <!-- Block 1: Cover -->
      <div class="ios-style-cover" style="background-image: url('${ios.coverImage}'); view-transition-name: hero-image-transition;">
          <div class="ios-style-cover-content">
              <div class="ios-kicker">${ios.kicker}</div>
              <h1 class="ios-title">${ios.title}</h1>
              <p class="ios-subtitle">${ios.subtitle}</p>
          </div>
      </div>

      <!-- Block 2: Intro -->
      <div class="ios-style-intro">
          <div class="ios-intro-box reveal-ios">${ios.intro[0]}</div>
          <div class="ios-intro-box reveal-ios">${ios.intro[1]}</div>
          <div class="ios-intro-box italic reveal-ios">${ios.intro[2]}</div>
      </div>

      <!-- Block 3: Core Issues -->
      <div class="ios-style-core">
          <h2 class="ios-section-title">QUYẾT SÁCH CHIẾN LƯỢC</h2>
          <div class="ios-bento-grid">
              ${bentoHtml}
          </div>
      </div>
      
      <!-- Block 3.5: Evaluation -->
      ${evaluationHtml}


      <!-- Block 4: Pedagogical Infographic Summary -->
      <div class="ios-style-infographic">
          <h2 class="ios-section-title">TỔNG KẾT KHOA HỌC (INFOGRAPHIC)</h2>
          <div class="tech-dashboard reveal-ios">
              <div class="tech-metrics-zone">
                  <div class="tech-widget gold">
                      <div class="tech-widget-icon">⏱️</div>
                      <div class="tech-widget-val count-up" data-val="${data.year.replace(/\D/g, '')}">${data.year.replace('Tháng ', 'T')}</div>
                      <div class="tech-widget-label">Năm tổ chức</div>
                      <div class="tech-progress-bar"></div>
                  </div>
                  <div class="tech-widget red">
                      <div class="tech-widget-icon">👥</div>
                      <div class="tech-widget-val count-up" data-val="${data.delegates.replace(/\D/g, '')}">${data.delegates.replace(' đại biểu', '').replace('Dự kiến ', '')}</div>
                      <div class="tech-widget-label">Đại biểu</div>
                      <div class="tech-progress-bar"></div>
                  </div>
                  <div class="tech-widget blue">
                      <div class="tech-widget-icon">⭐</div>
                      <div class="tech-widget-val count-up" data-val="${data.members.replace(/\D/g, '')}">${data.members.replace('Hơn ', '').replace('Gần ', '').replace(' đảng viên', '')}</div>
                      <div class="tech-widget-label">Đảng viên</div>
                      <div class="tech-progress-bar"></div>
                  </div>
              </div>
              <div class="tech-network-zone">
                  <div class="tech-core-node">${data.name}</div>
                  <div class="tech-nodes-container">
                      <div class="tech-node-item">
                          <div class="tech-node-dot"></div>
                          <div class="tech-node-text">${data.coreIssues[0]}</div>
                      </div>
                      <div class="tech-node-item">
                          <div class="tech-node-dot"></div>
                          <div class="tech-node-text">${data.coreIssues[1]}</div>
                      </div>
                      <div class="tech-node-item">
                          <div class="tech-node-dot"></div>
                          <div class="tech-node-text">${data.coreIssues[2]}</div>
                      </div>
                  </div>
              </div>
          </div>
      </div>

      <!-- Block 5: Gallery -->
      ${data.gallery && data.gallery.length > 0 ? `
      <div class="content-block gallery-block" style="padding-top: 40px;">
          <h2 class="ios-section-title">TƯ LIỆU HÌNH ẢNH NỔI BẬT</h2>
          <div class="magazine-gallery-grid">
              ${data.gallery.map(item => `
                  <div class="magazine-gallery-card reveal-ios">
                      <div class="gallery-card-img-wrapper">
                          <img src="${item.image}" alt="Hình ảnh tư liệu">
                      </div>
                      <p class="gallery-card-caption">${item.caption}</p>
                  </div>
              `).join('')}
          </div>
      </div>
      ` : ''}
    `;
    
    document.querySelector('.detail-content-scroll').appendChild(iosContainer);
    
    setTimeout(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !entry.target.classList.contains('in-view')) {
                    entry.target.classList.add('in-view');
                    
                    // Tech Dashboard: Decode text animation (Nhảy số)
                    const countUps = entry.target.querySelectorAll('.count-up');
                    countUps.forEach(el => {
                        const finalString = el.innerText;
                        // Avoid animating if string is too long, but here our numbers are short
                        const chars = '0123456789';
                        let iterations = 0;
                        const maxIterations = 25;
                        
                        const interval = setInterval(() => {
                            el.innerText = finalString.split('').map((char, index) => {
                                if (char === ' ' || char === ',' || char === '.') return char;
                                if (index < iterations / (maxIterations / finalString.length)) return finalString[index];
                                return chars[Math.floor(Math.random() * chars.length)];
                            }).join('');
                            
                            iterations++;
                            if (iterations >= maxIterations) {
                                clearInterval(interval);
                                el.innerText = finalString;
                            }
                        }, 40);
                    });
                }
            });
        }, { threshold: 0.2 });
        iosContainer.querySelectorAll('.reveal-ios').forEach(el => observer.observe(el));
    }, 300);
  } else {
    if (detailHero) detailHero.style.display = 'flex';
    if (detailGrid) detailGrid.style.display = 'grid';
  }
  
  // Reset scroll progress bar
  const progressBar = document.getElementById('detail-scroll-progress');
  if (progressBar) progressBar.style.width = '0%';
  
  // Set basic texts
  detailRoman.textContent = data.roman;
  detailTitle.textContent = data.name;
  detailSubtitle.textContent = `${data.year} • ${data.location}`;
  
  // Fade in animation for image
  detailHeroImg.style.viewTransitionName = 'hero-image-transition';
  detailHeroImg.style.transform = 'scale(1.15)';
  detailHeroImg.src = data.image;
  setTimeout(() => {
    detailHeroImg.style.transform = 'scale(1.0)';
  }, 100);
  
  // Set identity card list values
  infoYear.textContent = data.year;
  infoLocation.textContent = data.location;
  infoDelegates.textContent = data.delegates;
  infoMembers.textContent = data.members;
  infoLeader.textContent = data.leader;
  
  // Set editorial content blocks
  detailContext.classList.remove('shorthand-dropcap', 'nhandan-dropcap');
  if (index >= 0 && index <= 10) {
    detailContext.classList.add('nhandan-dropcap');
  }
  
  detailContext.innerHTML = data.context;
  detailGoals.textContent = data.goals;
  
  // Populating core issues list
  detailCoreIssues.innerHTML = '';
  
  if (index === 0) {
    // Custom premium E-Magazine Background Scrollmation layout for Congress I (Nhan Dan Style)
    const scrollmationSection = document.createElement('div');
    scrollmationSection.className = 'nhandan-scrollmation-section';
    
    scrollmationSection.innerHTML = `
      <div class="scrollmation-background-wrapper">
        <div class="scrollmation-bg-container">
          <img class="scrollmation-bg-img active" src="https://upload.wikimedia.org/wikipedia/commons/1/16/Le_Hong_Phong.gif" alt="Lê Hồng Phong">
          <img class="scrollmation-bg-img" src="data:image/jpeg;base64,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" alt="Congress I Base64 Image">
          <img class="scrollmation-bg-img" src="https://dukcq.hatinh.gov.vn/uploads/news/2023_04/image-20230424075720-1.jpeg" alt="Hà Huy Tập">
          <div class="scrollmation-dark-overlay"></div>
        </div>
      </div>
      <div class="scrollmation-text-layer">
        <div class="scrollmation-step align-left reveal-on-scroll" data-step="0">
          <div class="scrollmation-text-card">
            <h4 class="scrollmation-card-title">Khôi phục hệ thống tổ chức của Đảng</h4>
            <p class="scrollmation-card-text">Tập trung khôi phục và củng cố toàn bộ hệ thống tổ chức Đảng từ Trung ương đến chi bộ cơ sở sau thời kỳ khủng bố trắng tàn bạo của thực dân Pháp. Đại hội nhấn mạnh việc thống nhất ban lãnh đạo toàn quốc để tạo sức mạnh chỉ đạo xuyên suốt phong trào cách mạng.</p>
          </div>
        </div>
        <div class="scrollmation-step align-left reveal-on-scroll" data-step="1">
          <div class="scrollmation-text-card">
            <h4 class="scrollmation-card-title">Đẩy mạnh cuộc vận động quần chúng</h4>
            <p class="scrollmation-card-text">Xác định quần chúng lao động công - nông là gốc rễ cách mạng. Đại hội đề ra nhiệm vụ xây dựng phong trào đấu tranh sâu rộng, thành lập và củng cố các tổ chức Công hội đỏ, Nông hội đỏ để thu hút đông đảo giai cấp vô sản đấu tranh đòi quyền dân sinh, dân chủ.</p>
          </div>
        </div>
        <div class="scrollmation-step align-left reveal-on-scroll" data-step="2">
          <div class="scrollmation-text-card">
            <h4 class="scrollmation-card-title">Tuyên truyền chống chiến tranh đế quốc</h4>
            <p class="scrollmation-card-text">Trước bối cảnh nguy cơ chiến tranh thế giới mới đang cận kề, Đại hội quyết định đẩy mạnh tuyên truyền phản chiến, liên kết chặt chẽ sự nghiệp giải phóng dân tộc Việt Nam với sự nghiệp quốc tế vô sản và phong trào bảo vệ hòa bình thế giới.</p>
          </div>
        </div>
      </div>
    `;
    
    detailCoreIssues.appendChild(scrollmationSection);
    
    // Set up scroll handler
    const scrollContainer = document.querySelector('.detail-content-scroll');
    const steps = scrollmationSection.querySelectorAll('.scrollmation-step');
    const bgImages = scrollmationSection.querySelectorAll('.scrollmation-bg-img');
    
    const handleScrollmation = () => {
      // Check if element is still in DOM to prevent memory leaks
      if (!scrollmationSection.parentNode) {
        scrollContainer.removeEventListener('scroll', handleScrollmation);
        return;
      }
      
      let activeIndex = 0;
      let minDistance = Infinity;
      const containerRect = scrollContainer.getBoundingClientRect();
      const containerCenter = containerRect.top + containerRect.height / 2;
      
      steps.forEach((step, idx) => {
        const rect = step.getBoundingClientRect();
        const stepCenter = rect.top + rect.height / 2;
        const distance = Math.abs(stepCenter - containerCenter);
        if (distance < minDistance) {
          minDistance = distance;
          activeIndex = idx;
        }
      });
      
      bgImages.forEach((img, idx) => {
        if (idx === activeIndex) {
          img.classList.add('active');
        } else {
          img.classList.remove('active');
        }
      });
    };
    
    scrollContainer.addEventListener('scroll', handleScrollmation);
    
    // Trigger scrollmation handler once layout renders
    setTimeout(handleScrollmation, 150);
    
    // Observe new reveal-on-scroll elements in Congress I
    setTimeout(() => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      }, { root: scrollContainer, rootMargin: '0px 0px -15% 0px', threshold: 0.1 });
      
      steps.forEach(step => observer.observe(step));
    }, 200);
  } else if (index === 1) {
    // Custom premium E-Magazine Background Scrollmation layout for Congress II (Nhan Dan Style)
    const scrollmationSection = document.createElement('div');
    scrollmationSection.className = 'nhandan-scrollmation-section';
    
    scrollmationSection.innerHTML = `
      <div class="scrollmation-background-wrapper">
        <div class="scrollmation-bg-container">
          <img class="scrollmation-bg-img active" src="https://images.hcmcpv.org.vn/res/news/2017/05/18-05-2017-bac-ho-va-lua-chon-viet-bac-lam-can-cu-dia-khang-phap-A63D278D-details.jpg" alt="Bác Hồ làm việc">
          <img class="scrollmation-bg-img" src="https://scontent-atl3-1.xx.fbcdn.net/v/t1.6435-9/61659412_1236134659891659_1108166712726913024_n.jpg?stp=dst-jpg_tt6&cstp=mx720x529&ctp=s720x529&_nc_cat=105&ccb=1-7&_nc_sid=b96d88&_nc_ohc=L9R2SeeIuQcQ7kNvwGCrZ56&_nc_oc=AdroqjYSwYL-4M-2zeb9gaofe0f1KMBUbwspFuE9PoDg2hwa1yUgCpRCccxRYbJ_I_8&_nc_zt=23&_nc_ht=scontent-atl3-1.xx&_nc_gid=S2_24xYPKW9PrIZOuCnhuA&_nc_ss=7b20f&oh=00_Af-exD56TvQ3CiYm_6ptNyWfzUxi91Nrg6qXXhluHloUug&oe=6A44CAB7" alt="Bác Hồ và Đại tướng Võ Nguyên Giáp">
          <img class="scrollmation-bg-img" src="https://upload.wikimedia.org/wikipedia/commons/a/ae/Victory_in_Battle_of_Dien_Bien_Phu.jpg" alt="Chiến thắng Điện Biên Phủ">
          <div class="scrollmation-dark-overlay"></div>
        </div>
      </div>
      <div class="scrollmation-text-layer">
        <div class="scrollmation-step reveal-on-scroll" data-step="0">
          <div class="scrollmation-text-card">
            <h4 class="scrollmation-card-title">Đưa Đảng ra hoạt động công khai</h4>
            <p class="scrollmation-card-text">Quyết định đưa Đảng ra hoạt động công khai dưới tên gọi mới: Đảng Lao động Việt Nam. Đây là bước ngoặt quan trọng giúp Đảng trực tiếp gắn kết chặt chẽ hơn với quần chúng nhân dân, lãnh đạo toàn diện cuộc kháng chiến.</p>
          </div>
        </div>
        <div class="scrollmation-step reveal-on-scroll" data-step="1">
          <div class="scrollmation-text-card">
            <h4 class="scrollmation-card-title">Thông qua Báo cáo Chính trị lịch sử</h4>
            <p class="scrollmation-card-text">Đại hội đã thông qua Báo cáo Chính trị có ý nghĩa lịch sử sâu sắc: "Hoàn thành giải phóng dân tộc, phát triển dân chủ nhân dân, tiến tới chủ nghĩa xã hội", định hình con đường đi lên của cách mạng Việt Nam.</p>
          </div>
        </div>
        <div class="scrollmation-step reveal-on-scroll" data-step="2">
          <div class="scrollmation-text-card">
            <h4 class="scrollmation-card-title">Tinh thần đại đoàn kết toàn dân tộc</h4>
            <p class="scrollmation-card-text">Quy tụ tinh thần đại đoàn kết toàn dân tộc làm nền móng vững chắc, chuẩn bị toàn bộ lực lượng và ý chí chiến đấu để quyết định thắng lợi lịch sử Điện Biên Phủ lừng lẫy năm châu, chấn động địa cầu vào năm 1954.</p>
          </div>
        </div>
      </div>
    `;
    
    detailCoreIssues.appendChild(scrollmationSection);
    
    // Set up scroll handler for the background images
    const scrollContainer = document.querySelector('.detail-content-scroll');
    const steps = scrollmationSection.querySelectorAll('.scrollmation-step');
    const bgImages = scrollmationSection.querySelectorAll('.scrollmation-bg-img');
    
    const handleScrollmation = () => {
      // Check if element is still in DOM to prevent memory leaks
      if (!scrollmationSection.parentNode) {
        scrollContainer.removeEventListener('scroll', handleScrollmation);
        return;
      }
      
      let activeIndex = 0;
      let minDistance = Infinity;
      const containerRect = scrollContainer.getBoundingClientRect();
      // Calculate intersection near the center of the screen
      const containerCenter = containerRect.top + containerRect.height / 2;
      
      steps.forEach((step, idx) => {
        const rect = step.getBoundingClientRect();
        const stepCenter = rect.top + rect.height / 2;
        const distance = Math.abs(stepCenter - containerCenter);
        if (distance < minDistance) {
          minDistance = distance;
          activeIndex = idx;
        }
      });
      
      bgImages.forEach((img, idx) => {
        if (idx === activeIndex) {
          img.classList.add('active');
        } else {
          img.classList.remove('active');
        }
      });
    };
    
    scrollContainer.addEventListener('scroll', handleScrollmation);
    
    // Trigger scrollmation handler once layout renders
    setTimeout(handleScrollmation, 150);
    
    // Observe new reveal-on-scroll elements in Congress II
    setTimeout(() => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      }, { root: scrollContainer, rootMargin: '0px 0px -15% 0px', threshold: 0.1 });
      
      steps.forEach(step => observer.observe(step));
    }, 200);
  } else if (index === 2) {
    // Custom premium E-Magazine Background Scrollmation layout for Congress III (Nhan Dan Style)
    const scrollmationSection = document.createElement('div');
    scrollmationSection.className = 'nhandan-scrollmation-section';
    
    scrollmationSection.innerHTML = `
      <div class="scrollmation-background-wrapper">
        <div class="scrollmation-bg-container">
          <img class="scrollmation-bg-img active" src="https://imgnvsk.vnanet.vn/MediaUpload/Org/2023/08/25/dh-3-125-10-54-14.jpg" alt="Chủ tịch Hồ Chí Minh phát biểu">
          <img class="scrollmation-bg-img" src="https://file.qdnd.vn/data/images/0/2017/04/06/phucthang/06042017ttruc13.jpg?w=500" alt="Đồng chí Lê Duẩn">
          <img class="scrollmation-bg-img" src="https://imgnvsk.vnanet.vn/MediaUpload/Content/2024/06/06/156-16-8-39.jpg" alt="Đại hội III">
          <div class="scrollmation-dark-overlay" style="background: linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0.85) 100%);"></div>
        </div>
      </div>
      <div class="scrollmation-text-layer">
        <div class="scrollmation-step align-center reveal-on-scroll" data-step="0">
          <div class="scrollmation-text-card">
            <h4 class="scrollmation-card-title">Hai nhiệm vụ chiến lược song song</h4>
            <p class="scrollmation-card-text">Đề ra hai nhiệm vụ chiến lược: Miền Bắc là hậu phương lớn có vai trò quyết định nhất; miền Nam là tiền tuyến lớn có vai trò quyết định trực tiếp đối với sự nghiệp giải phóng dân tộc.</p>
          </div>
        </div>
        <div class="scrollmation-step align-center reveal-on-scroll" data-step="1">
          <div class="scrollmation-text-card">
            <h4 class="scrollmation-card-title">Kế hoạch 5 năm lần thứ nhất</h4>
            <p class="scrollmation-card-text">Thông qua Kế hoạch 5 năm lần thứ nhất (1961 - 1965) nhằm xây dựng cơ sở vật chất kỹ thuật bước đầu cho chủ nghĩa xã hội ở miền Bắc.</p>
          </div>
        </div>
        <div class="scrollmation-step align-center reveal-on-scroll" data-step="2">
          <div class="scrollmation-text-card">
            <h4 class="scrollmation-card-title">Cách mạng miền Nam</h4>
            <p class="scrollmation-card-text">Xác định con đường giải phóng miền Nam bằng bạo lực cách mạng, kết hợp đấu tranh chính trị và đấu tranh vũ trang.</p>
          </div>
        </div>
      </div>
    `;
    
    detailCoreIssues.appendChild(scrollmationSection);
    
    // Set up scroll handler
    const scrollContainer = document.querySelector('.detail-content-scroll');
    const steps = scrollmationSection.querySelectorAll('.scrollmation-step');
    const bgImages = scrollmationSection.querySelectorAll('.scrollmation-bg-img');
    
    const handleScrollmation = () => {
      // Check if element is still in DOM to prevent memory leaks
      if (!scrollmationSection.parentNode) {
        scrollContainer.removeEventListener('scroll', handleScrollmation);
        return;
      }
      
      let activeIndex = 0;
      let minDistance = Infinity;
      const containerRect = scrollContainer.getBoundingClientRect();
      const containerCenter = containerRect.top + containerRect.height / 2;
      
      steps.forEach((step, idx) => {
        const rect = step.getBoundingClientRect();
        const stepCenter = rect.top + rect.height / 2;
        const distance = Math.abs(stepCenter - containerCenter);
        if (distance < minDistance) {
          minDistance = distance;
          activeIndex = idx;
        }
      });
      
      bgImages.forEach((img, idx) => {
        if (idx === activeIndex) {
          img.classList.add('active');
        } else {
          img.classList.remove('active');
        }
      });
    };
    
    scrollContainer.addEventListener('scroll', handleScrollmation);
    
    // Trigger scrollmation handler once layout renders
    setTimeout(handleScrollmation, 150);
    
    // Observe new reveal-on-scroll elements in Congress III
    setTimeout(() => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      }, { root: scrollContainer, rootMargin: '0px 0px -15% 0px', threshold: 0.1 });
      
      steps.forEach(step => observer.observe(step));
    }, 200);
  } else if (index === 3) {
    // Custom premium E-Magazine Background Scrollmation layout for Congress IV (Nhan Dan Split-Screen)
    const splitSection = document.createElement('div');
    splitSection.className = 'nhandan-split-section';
    
    splitSection.innerHTML = `
      <div class="nhandan-split-media">
        <img class="scrollmation-bg-img active" src="https://ttdn.vn/Uploads/Images/2024/5/1/17/ttxvn-2604-chien-dich-hcm-3-515720240430085924.jpg" alt="Đại hội IV">
        <img class="scrollmation-bg-img" src="https://imgnvsk.vnanet.vn/MediaUpload/Org/2023/08/19/dh-iv-319-15-49-5.png" alt="Nhân dân chào mừng">
        <img class="scrollmation-bg-img" src="https://bizweb.dktcdn.net/100/378/894/files/4.jpg?v=1627978828806" alt="Kinh tế Nhà nước">
      </div>
      <div class="nhandan-split-text">
        <div class="nhandan-split-step reveal-on-scroll" data-step="0">
          <div class="nhandan-split-card">
            <h4 class="scrollmation-card-title">Hoàn thành thống nhất đất nước về mặt Nhà nước</h4>
            <p class="scrollmation-card-text">Mở ra kỷ nguyên mới: Kỷ nguyên độc lập, thống nhất và cả nước cùng đi lên chủ nghĩa xã hội. Đây là dấu mốc lịch sử vĩ đại của dân tộc sau nhiều thập kỷ chiến tranh.</p>
          </div>
        </div>
        <div class="nhandan-split-step reveal-on-scroll" data-step="1">
          <div class="nhandan-split-card">
            <h4 class="scrollmation-card-title">Đổi tên Đảng Cộng sản Việt Nam</h4>
            <p class="scrollmation-card-text">Chính thức đổi tên Đảng Lao động Việt Nam thành Đảng Cộng sản Việt Nam và khôi phục lại chức danh Tổng Bí thư Ban Chấp hành Trung ương, khẳng định vai trò lãnh đạo tuyệt đối và duy nhất của Đảng.</p>
          </div>
        </div>
        <div class="nhandan-split-step reveal-on-scroll" data-step="2">
          <div class="nhandan-split-card">
            <h4 class="scrollmation-card-title">Phát triển nền kinh tế quốc dân</h4>
            <p class="scrollmation-card-text">Đề ra đường lối xây dựng nền kinh tế xã hội chủ nghĩa lớn mạnh, khôi phục hạ tầng kỹ thuật và nâng cao đời sống của nhân dân cả hai miền, hướng tới xây dựng một nước Việt Nam hòa bình, độc lập, thống nhất và xã hội chủ nghĩa.</p>
          </div>
        </div>
      </div>
    `;
    
    detailCoreIssues.appendChild(splitSection);
    
    // Set up scroll handler for the split media
    const scrollContainer = document.querySelector('.detail-content-scroll');
    const steps = splitSection.querySelectorAll('.nhandan-split-step');
    const bgImages = splitSection.querySelectorAll('.scrollmation-bg-img');
    
    const handleSplitScroll = () => {
      if (!splitSection.parentNode) {
        scrollContainer.removeEventListener('scroll', handleSplitScroll);
        return;
      }
      
      let activeIndex = 0;
      let minDistance = Infinity;
      const containerRect = scrollContainer.getBoundingClientRect();
      const containerCenter = containerRect.top + containerRect.height / 2;
      
      steps.forEach((step, idx) => {
        const rect = step.getBoundingClientRect();
        const stepCenter = rect.top + rect.height / 2;
        const distance = Math.abs(stepCenter - containerCenter);
        if (distance < minDistance) {
          minDistance = distance;
          activeIndex = idx;
        }
      });
      
      bgImages.forEach((img, idx) => {
        if (idx === activeIndex) {
          img.classList.add('active');
        } else {
          img.classList.remove('active');
        }
      });
    };
    
    scrollContainer.addEventListener('scroll', handleSplitScroll);
    setTimeout(handleSplitScroll, 150);
    
    // Observe reveal animations
    setTimeout(() => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      }, { root: scrollContainer, rootMargin: '0px 0px -15% 0px', threshold: 0.1 });
      
      steps.forEach(step => observer.observe(step));
    }, 200);
  } else if (index === 4) {
    // Custom premium E-Magazine Background Scrollmation layout for Congress V (Alternating Zig-Zag Style)
    const scrollmationSection = document.createElement('div');
    scrollmationSection.className = 'nhandan-scrollmation-section';
    
    scrollmationSection.innerHTML = `
      <div class="scrollmation-background-wrapper">
        <div class="scrollmation-bg-container">
          <img class="scrollmation-bg-img active" src="https://cdnphoto.dantri.com.vn/qPkUa6ClemG0f8SJ9MNZq_CDXZk=/thumb_w/1470/2026/01/15/dai-hoi-lan-thu-v-cua-dang-xay-dung-chu-nghia-xa-hoi-va-bao-ve-to-quoc-xhcn-cropped-1768462849600.jpg" alt="Toàn cảnh Đại hội V">
          <img class="scrollmation-bg-img" src="https://vcdn1-ngoisao.vnecdn.net/2016/11/14/mau-dich-6-1479096582.jpg?w=460&h=0&q=100&dpr=2&fit=crop&s=QfeEcG31fwB_L02y8m2OiA" alt="Sản xuất tiêu dùng">
          <img class="scrollmation-bg-img" src="https://baothainguyen.vn/file/e7837c027f6ecd14017ffa4e5f2a0e34/012024/1-chien-tranh-bien-gioi-tay-nam_20240101234355.jpg" alt="Bảo vệ chủ quyền">
          <div class="scrollmation-dark-overlay"></div>
        </div>
      </div>
      <div class="scrollmation-text-layer">
        <div class="scrollmation-step align-left reveal-on-scroll" data-step="0">
          <div class="scrollmation-text-card">
            <h4 class="scrollmation-card-title">Nhìn thẳng vào sự thật</h4>
            <p class="scrollmation-card-text">Nhận định thẳng thắn những khó khăn kinh tế to lớn và những sai lầm chủ quan trong việc bố trí cơ cấu đầu tư quá lớn vào công nghiệp nặng, dẫn đến tình trạng khủng hoảng kinh tế - xã hội nghiêm trọng.</p>
          </div>
        </div>
        <div class="scrollmation-step reveal-on-scroll" data-step="1">
          <div class="scrollmation-text-card">
            <h4 class="scrollmation-card-title">Nông nghiệp là mặt trận hàng đầu</h4>
            <p class="scrollmation-card-text">Xác định nông nghiệp là mặt trận hàng đầu, đẩy mạnh sản xuất hàng tiêu dùng và tập trung mở rộng xuất khẩu hàng hóa nhằm nhanh chóng ổn định và cải thiện đời sống nhân dân.</p>
          </div>
        </div>
        <div class="scrollmation-step align-left reveal-on-scroll" data-step="2">
          <div class="scrollmation-text-card">
            <h4 class="scrollmation-card-title">Bảo vệ vững chắc Tổ quốc</h4>
            <p class="scrollmation-card-text">Quyết tâm bảo vệ chủ quyền biên giới phía Bắc và phía Tây Nam, đập tan mọi âm mưu phá hoại, đồng thời thực hiện nghĩa vụ quốc tế cao cả với các nước anh em.</p>
          </div>
        </div>
      </div>
    `;
    
    detailCoreIssues.appendChild(scrollmationSection);
    
    // Set up scroll handler
    const scrollContainer = document.querySelector('.detail-content-scroll');
    const steps = scrollmationSection.querySelectorAll('.scrollmation-step');
    const bgImages = scrollmationSection.querySelectorAll('.scrollmation-bg-img');
    
    const handleScrollmation = () => {
      // Check if element is still in DOM to prevent memory leaks
      if (!scrollmationSection.parentNode) {
        scrollContainer.removeEventListener('scroll', handleScrollmation);
        return;
      }
      
      let activeIndex = 0;
      let minDistance = Infinity;
      const containerRect = scrollContainer.getBoundingClientRect();
      const containerCenter = containerRect.top + containerRect.height / 2;
      
      steps.forEach((step, idx) => {
        const rect = step.getBoundingClientRect();
        const stepCenter = rect.top + rect.height / 2;
        const distance = Math.abs(stepCenter - containerCenter);
        if (distance < minDistance) {
          minDistance = distance;
          activeIndex = idx;
        }
      });
      
      bgImages.forEach((img, idx) => {
        if (idx === activeIndex) {
          img.classList.add('active');
        } else {
          img.classList.remove('active');
        }
      });
    };
    
    scrollContainer.addEventListener('scroll', handleScrollmation);
    setTimeout(handleScrollmation, 150);
    
    // Observe reveal animations
    setTimeout(() => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      }, { root: scrollContainer, rootMargin: '0px 0px -15% 0px', threshold: 0.1 });
      
      steps.forEach(step => observer.observe(step));
    }, 200);
  } else if (index === 5) {
    // Custom premium E-Magazine Parallax layout for Congress VI (Full-screen Parallax)
    const parallaxSection = document.createElement('div');
    parallaxSection.className = 'nhandan-parallax-section';
    
    parallaxSection.innerHTML = `
      <section class="parallax-step" style="background-image: url('https://imgnvsk.vnanet.vn/MediaUpload/Medium/2023/07/21/vna-potal-ky-niem-105-nam-ngay-sinh-tong-bi-thu-nguyen-van-linh-171915-172020-nguoi-khoi-xuong-cong-cuoc-doi-moi-482975621-16-26-32.jpeg');">
        <div class="parallax-content reveal-on-scroll">
          <h4 class="scrollmation-card-title">Mốc son lịch sử Đổi mới</h4>
          <p class="scrollmation-card-text">Đặt nền móng cho việc chuyển đổi căn bản sang nền kinh tế thị trường định hướng xã hội chủ nghĩa, mở ra luồng sinh khí phát triển mạnh mẽ chưa từng có trong lịch sử dân tộc.</p>
        </div>
      </section>
      
      <section class="parallax-step" style="background-image: url('https://photo.znews.vn/w1920/Uploaded/xpcwvovb/2014_08_26/pho_co8.jpg');">
        <div class="parallax-content reveal-on-scroll">
          <h4 class="scrollmation-card-title">Nhìn thẳng vào sự thật</h4>
          <p class="scrollmation-card-text">Thực hiện phương châm cách mạng: "Nhìn thẳng vào sự thật, đánh giá đúng sự thật, nói rõ sự thật" để cương quyết sửa chữa những sai lầm duy ý chí trong quá khứ.</p>
        </div>
      </section>
      
      <section class="parallax-step" style="background-image: url('https://imgnvsk.vnanet.vn/mediaupload/content/2025/01/23/423-11-26-35.jpg');">
        <div class="parallax-content reveal-on-scroll">
          <h4 class="scrollmation-card-title">Ba chương trình kinh tế đột phá</h4>
          <p class="scrollmation-card-text">Đề ra ba chương trình kinh tế trọng điểm mang tính đột phá toàn diện để giải phóng sức sản xuất: Chương trình lương thực - thực phẩm, Chương trình hàng tiêu dùng và Chương trình hàng xuất khẩu.</p>
        </div>
      </section>
    `;
    
    detailCoreIssues.appendChild(parallaxSection);
    
    // Set up intersection observer for parallax content cards
    const scrollContainer = document.querySelector('.detail-content-scroll');
    const steps = parallaxSection.querySelectorAll('.parallax-step');
    
    setTimeout(() => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      }, { root: scrollContainer, rootMargin: '0px 0px -10% 0px', threshold: 0.2 });
      
      steps.forEach(step => observer.observe(step));
    }, 200);
  } else if (index === 6) {
    // Custom premium E-Magazine Background Scrollmation layout for Congress VII (Bottom-Aligned Cinematic Style)
    const scrollmationSection = document.createElement('div');
    scrollmationSection.className = 'nhandan-scrollmation-section';
    
    scrollmationSection.innerHTML = `
      <div class="scrollmation-background-wrapper">
        <div class="scrollmation-bg-container">
          <img class="scrollmation-bg-img active" src="https://photo.znews.vn/w1920/Uploaded/kcwvouvs/2021_01_24/daihoivii_dangcongsan.jpg" alt="Toàn cảnh Đại hội VII">
          <img class="scrollmation-bg-img" src="https://imgnvsk.vnanet.vn/MediaUpload/Org/2023/07/21/vna-potal-ky-niem-105-nam-ngay-sinh-tong-bi-thu-nguyen-van-linh-171915-172020-nguoi-khoi-xuong-cong-cuoc-doi-moi-482975822-16-26-32.jpg" alt="Nền tảng tư tưởng">
          <img class="scrollmation-bg-img" src="https://vnn-imgs-a1.vgcloud.vn/img.infonet.vn/w660/Uploaded/2020/iftqd/2016_01_06/dai_hoi_dang_7.gif?width=0&s=_QZ2Pna_IPCJG2k9T5iAPA" alt="Ngoại giao đa phương">
          <div class="scrollmation-dark-overlay" style="background: linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.4) 30%, transparent 100%);"></div>
        </div>
      </div>
      <div class="scrollmation-text-layer">
        <div class="scrollmation-step align-bottom reveal-on-scroll" data-step="0">
          <div class="scrollmation-text-card">
            <h4 class="scrollmation-card-title">Thông qua Cương lĩnh 1991</h4>
            <p class="scrollmation-card-text">Thông qua Cương lĩnh xây dựng đất nước trong thời kỳ quá độ lên chủ nghĩa xã hội (Cương lĩnh 1991), định hình mô hình và con đường đi lên chủ nghĩa xã hội ở nước ta.</p>
          </div>
        </div>
        <div class="scrollmation-step align-bottom reveal-on-scroll" data-step="1">
          <div class="scrollmation-text-card">
            <h4 class="scrollmation-card-title">Nền tảng tư tưởng vững chắc</h4>
            <p class="scrollmation-card-text">Lần đầu tiên khẳng định rõ ràng: Đảng lấy chủ nghĩa Mác - Lênin và tư tưởng Hồ Chí Minh làm nền tảng tư tưởng, kim chỉ nam cho mọi hành động của Đảng và cách mạng Việt Nam.</p>
          </div>
        </div>
        <div class="scrollmation-step align-bottom reveal-on-scroll" data-step="2">
          <div class="scrollmation-text-card">
            <h4 class="scrollmation-card-title">Ngoại giao đa phương hóa</h4>
            <p class="scrollmation-card-text">Đề ra đường lối đối ngoại độc lập, tự chủ, đa phương hóa, đa dạng hóa với phương châm nổi tiếng: "Việt Nam muốn là bạn với tất cả các nước trong cộng đồng thế giới".</p>
          </div>
        </div>
      </div>
    `;
    
    detailCoreIssues.appendChild(scrollmationSection);
    
    // Set up scroll handler
    const scrollContainer = document.querySelector('.detail-content-scroll');
    const steps = scrollmationSection.querySelectorAll('.scrollmation-step');
    const bgImages = scrollmationSection.querySelectorAll('.scrollmation-bg-img');
    
    const handleScrollmation = () => {
      if (!scrollmationSection.parentNode) {
        scrollContainer.removeEventListener('scroll', handleScrollmation);
        return;
      }
      
      let activeIndex = 0;
      let minDistance = Infinity;
      const containerRect = scrollContainer.getBoundingClientRect();
      const containerCenter = containerRect.top + containerRect.height / 2;
      
      steps.forEach((step, idx) => {
        const rect = step.getBoundingClientRect();
        // Since it's bottom aligned, calculate distance based on the bottom center of the screen
        const stepCenter = rect.top + rect.height / 2;
        const distance = Math.abs(stepCenter - containerCenter);
        if (distance < minDistance) {
          minDistance = distance;
          activeIndex = idx;
        }
      });
      
      bgImages.forEach((img, idx) => {
        if (idx === activeIndex) {
          img.classList.add('active');
        } else {
          img.classList.remove('active');
        }
      });
    };
    
    scrollContainer.addEventListener('scroll', handleScrollmation);
    setTimeout(handleScrollmation, 150);
    
    // Observe reveal animations
    setTimeout(() => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      }, { root: scrollContainer, rootMargin: '0px 0px -15% 0px', threshold: 0.1 });
      
      steps.forEach(step => observer.observe(step));
    }, 200);
  } else if (index === 7) {
    // Custom premium E-Magazine Stacking Cards layout for Congress VIII
    const stackingSection = document.createElement('div');
    stackingSection.className = 'nhandan-scrollmation-section nhandan-stacking-section';
    
    stackingSection.innerHTML = `
      <div class="scrollmation-background-wrapper">
        <div class="scrollmation-bg-container">
          <img class="scrollmation-bg-img active" src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTLSQeN3VgNEqrnkcgN2sYeQBPoW55d7_SCdA&s" alt="Khôi phục kinh tế">
          <img class="scrollmation-bg-img" src="https://dddn.1cdn.vn/2021/03/16/diendandoanhnghiep.vn-media-uploaded-346-2021-03-16-_kinhtetunhan2.jpg" alt="Công nghiệp hóa">
          <img class="scrollmation-bg-img" src="https://mekongasean.vn/stores/news_dataimages/2025/072025/23/17/quang-canh-hoi-nghi-thuong-nien-bo-truong-ngoai-giao20250723173208.jpg?rt=20250728083017" alt="Hội nhập quốc tế">
          <div class="scrollmation-dark-overlay"></div>
        </div>
      </div>
      <div class="scrollmation-text-layer">
        <div class="stacking-step" data-step="0">
          <div class="stacking-card">
            <h4 class="scrollmation-card-title">Cơ bản thoát khỏi khủng hoảng</h4>
            <p class="scrollmation-card-text">Khẳng định nước ta đã cơ bản thoát khỏi khủng hoảng kinh tế - xã hội nghiêm trọng kéo dài, tạo tiền đề vật chất và tinh thần vững chắc để chuyển sang giai đoạn phát triển mới.</p>
          </div>
        </div>
        <div class="stacking-step" data-step="1">
          <div class="stacking-card">
            <h4 class="scrollmation-card-title">Đẩy mạnh Công nghiệp hóa</h4>
            <p class="scrollmation-card-text">Xác lập chủ trương đẩy mạnh công nghiệp hóa, hiện đại hóa đất nước làm nhiệm vụ trung tâm lâu dài, phấn đấu đưa nước ta cơ bản trở thành một nước công nghiệp.</p>
          </div>
        </div>
        <div class="stacking-step" data-step="2">
          <div class="stacking-card">
            <h4 class="scrollmation-card-title">Hội nhập Kinh tế thế giới</h4>
            <p class="scrollmation-card-text">Khẳng định rõ quan điểm xây dựng nền kinh tế thị trường, đẩy mạnh đối ngoại và hội nhập quốc tế (chính thức gia nhập ASEAN năm 1995), vươn mình ra biển lớn.</p>
          </div>
        </div>
      </div>
    `;
    
    detailCoreIssues.appendChild(stackingSection);
    
    // Set up scroll handler for background cross-fade
    const scrollContainer = document.querySelector('.detail-content-scroll');
    const steps = stackingSection.querySelectorAll('.stacking-step');
    const bgImages = stackingSection.querySelectorAll('.scrollmation-bg-img');
    
    const handleScrollmation = () => {
      if (!stackingSection.parentNode) {
        scrollContainer.removeEventListener('scroll', handleScrollmation);
        return;
      }
      
      let activeIndex = 0;
      let minDistance = Infinity;
      const containerRect = scrollContainer.getBoundingClientRect();
      const stickPoint = containerRect.top + containerRect.height * 0.4; // Point where cards stick
      
      steps.forEach((step, idx) => {
        const rect = step.getBoundingClientRect();
        // Since cards stick, we use their top position relative to the stick point
        const distance = Math.abs(rect.top - stickPoint);
        if (distance < minDistance) {
          minDistance = distance;
          activeIndex = idx;
        }
      });
      
      bgImages.forEach((img, idx) => {
        if (idx === activeIndex) {
          img.classList.add('active');
        } else {
          img.classList.remove('active');
        }
      });
    };
    
    scrollContainer.addEventListener('scroll', handleScrollmation);
    setTimeout(handleScrollmation, 150);
  } else if (index === 8) {
    // Custom premium E-Magazine Transparent Typography (Ghost Text) layout for Congress IX
    const transparentSection = document.createElement('div');
    transparentSection.className = 'nhandan-scrollmation-section nhandan-transparent-section';
    
    transparentSection.innerHTML = `
      <div class="scrollmation-background-wrapper">
        <div class="scrollmation-bg-container">
          <img class="scrollmation-bg-img active" src="https://imgnvsk.vnanet.vn/MediaUpload/Medium/2023/07/22/untitled22-10-12-47.png" alt="Mô hình kinh tế tổng quát">
          <img class="scrollmation-bg-img" src="https://imgnvsk.vnanet.vn/MediaUpload/Content/2024/12/17/917-10-4-1.jpg" alt="Đại đoàn kết toàn dân tộc">
          <img class="scrollmation-bg-img" src="https://buulong.com.vn/wp-content/uploads/2026/01/gioi-thieu-ve-pho-co-ha-noi-c5a9f1.webp" alt="Chiến lược 10 năm">
          <div class="scrollmation-dark-overlay"></div>
        </div>
      </div>
      <div class="scrollmation-text-layer">
        <div class="transparent-step reveal-on-scroll" data-step="0">
          <div class="transparent-card">
            <h4 class="scrollmation-card-title">Kinh tế thị trường định hướng XHCN</h4>
            <p class="scrollmation-card-text">Lần đầu tiên khẳng định rõ ràng tính chất pháp lý: "Nền kinh tế thị trường định hướng xã hội chủ nghĩa là mô hình kinh tế tổng quát của nước ta trong thời kỳ quá độ".</p>
          </div>
        </div>
        <div class="transparent-step reveal-on-scroll" data-step="1">
          <div class="transparent-card">
            <h4 class="scrollmation-card-title">Đại đoàn kết toàn dân tộc</h4>
            <p class="scrollmation-card-text">Xác định khối đại đoàn kết toàn dân tộc dựa trên liên minh công nhân - nông dân - trí thức là động lực chủ yếu để xây dựng và bảo vệ Tổ quốc vững chắc.</p>
          </div>
        </div>
        <div class="transparent-step reveal-on-scroll" data-step="2">
          <div class="transparent-card">
            <h4 class="scrollmation-card-title">Chiến lược 10 năm (2001 - 2010)</h4>
            <p class="scrollmation-card-text">Thông qua Chiến lược phát triển kinh tế - xã hội 10 năm, phấn đấu đưa đất nước thoát khỏi tình trạng kém phát triển, vươn lên mạnh mẽ trong thế kỷ XXI.</p>
          </div>
        </div>
      </div>
    `;
    
    detailCoreIssues.appendChild(transparentSection);
    
    // Set up scroll handler for background cross-fade
    const scrollContainer = document.querySelector('.detail-content-scroll');
    const steps = transparentSection.querySelectorAll('.transparent-step');
    const bgImages = transparentSection.querySelectorAll('.scrollmation-bg-img');
    
    const handleScrollmation = () => {
      if (!transparentSection.parentNode) {
        scrollContainer.removeEventListener('scroll', handleScrollmation);
        return;
      }
      
      let activeIndex = 0;
      let minDistance = Infinity;
      const containerRect = scrollContainer.getBoundingClientRect();
      const containerCenter = containerRect.top + containerRect.height / 2;
      
      steps.forEach((step, idx) => {
        const rect = step.getBoundingClientRect();
        const stepCenter = rect.top + rect.height / 2;
        const distance = Math.abs(stepCenter - containerCenter);
        if (distance < minDistance) {
          minDistance = distance;
          activeIndex = idx;
        }
      });
      
      bgImages.forEach((img, idx) => {
        if (idx === activeIndex) {
          img.classList.add('active');
        } else {
          img.classList.remove('active');
        }
      });
    };
    
    scrollContainer.addEventListener('scroll', handleScrollmation);
    setTimeout(handleScrollmation, 150);
    
    // Observe reveal animations
    setTimeout(() => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      }, { root: scrollContainer, rootMargin: '0px 0px -20% 0px', threshold: 0.3 });
      
      steps.forEach(step => observer.observe(step));
    }, 200);
  } else if (index === 9) {
    // Custom premium E-Magazine Full-height Glass Sidebar layout for Congress X
    const sidebarSection = document.createElement('div');
    sidebarSection.className = 'nhandan-scrollmation-section nhandan-sidebar-section';
    
    sidebarSection.innerHTML = `
      <div class="scrollmation-background-wrapper">
        <div class="scrollmation-bg-container">
          <img class="scrollmation-bg-img active" src="https://redsvn.net/wp-content/uploads/2022/03/Hanoi-2022-09.jpg" alt="Thoát khỏi quốc gia nghèo">
          <img class="scrollmation-bg-img" src="https://co-opmart.com.vn/Uploads/AboutUs/history-10.jpg" alt="Kinh tế tư nhân">
          <img class="scrollmation-bg-img" src="https://imgnvsk.vnanet.vn/MediaUpload/Org/2023/08/25/dh-10-125-13-59-45.jpg" alt="Xây dựng Đảng">
        </div>
      </div>
      <div class="scrollmation-text-layer">
        <div class="sidebar-step" data-step="0">
          <div class="sidebar-card">
            <h4 class="scrollmation-card-title">Cột mốc tăng trưởng vượt trội</h4>
            <p class="scrollmation-card-text">Đưa đất nước thoát khỏi nhóm quốc gia nghèo, thu nhập thấp kém phát triển, ghi nhận cột mốc tăng trưởng kinh tế vượt trội trong bối cảnh chuẩn bị gia nhập WTO.</p>
          </div>
        </div>
        <div class="sidebar-step" data-step="1">
          <div class="sidebar-card">
            <h4 class="scrollmation-card-title">Kinh tế tư nhân cất cánh</h4>
            <p class="scrollmation-card-text">Đột phá tư duy khi chính thức cho phép Đảng viên làm kinh tế tư nhân, giúp giải phóng tối đa sức sản xuất xã hội, tạo điều kiện cho các doanh nghiệp bứt phá.</p>
          </div>
        </div>
        <div class="sidebar-step" data-step="2">
          <div class="sidebar-card">
            <h4 class="scrollmation-card-title">Xây dựng Đảng trong sạch</h4>
            <p class="scrollmation-card-text">Đặt công tác phòng, chống tham nhũng, lãng phí và xây dựng Đảng trong sạch làm nhiệm vụ then chốt hàng đầu, củng cố niềm tin của nhân dân.</p>
          </div>
        </div>
      </div>
    `;
    
    detailCoreIssues.appendChild(sidebarSection);
    
    // Set up scroll handler for background cross-fade
    const scrollContainer = document.querySelector('.detail-content-scroll');
    const steps = sidebarSection.querySelectorAll('.sidebar-step');
    const bgImages = sidebarSection.querySelectorAll('.scrollmation-bg-img');
    
    const handleScrollmation = () => {
      if (!sidebarSection.parentNode) {
        scrollContainer.removeEventListener('scroll', handleScrollmation);
        return;
      }
      
      let activeIndex = 0;
      let minDistance = Infinity;
      const containerRect = scrollContainer.getBoundingClientRect();
      const containerCenter = containerRect.top + containerRect.height / 2;
      
      steps.forEach((step, idx) => {
        const rect = step.getBoundingClientRect();
        const stepCenter = rect.top + rect.height / 2;
        const distance = Math.abs(stepCenter - containerCenter);
        if (distance < minDistance) {
          minDistance = distance;
          activeIndex = idx;
        }
      });
      
      bgImages.forEach((img, idx) => {
        if (idx === activeIndex) {
          img.classList.add('active');
        } else {
          img.classList.remove('active');
        }
      });
    };
    
    scrollContainer.addEventListener('scroll', handleScrollmation);
    setTimeout(handleScrollmation, 150);
  } else if (index === 10) {
    // Custom premium E-Magazine Horizontal Scrollmation layout for Congress XI
    const horizontalSection = document.createElement('div');
    horizontalSection.className = 'nhandan-scrollmation-section nhandan-horizontal-section';
    
    horizontalSection.innerHTML = `
      <div class="horizontal-sticky-container">
        <div class="horizontal-track">
          <!-- Slide 1 -->
          <div class="horizontal-slide">
            <img src="https://upload.wikimedia.org/wikipedia/vi/0/0c/DHXI.jpg" alt="Cương lĩnh xây dựng">
            <div class="horizontal-dark-overlay"></div>
            <div class="horizontal-card">
              <h4 class="scrollmation-card-title">Cương lĩnh xây dựng đất nước</h4>
              <p class="scrollmation-card-text">Thông qua Cương lĩnh bổ sung và phát triển năm 2011, đúc kết 8 đặc trưng cốt lõi của xã hội xã hội chủ nghĩa tại Việt Nam trong thời kỳ quá độ.</p>
            </div>
          </div>
          <!-- Slide 2 -->
          <div class="horizontal-slide">
            <img src="https://cdnmedia.baotintuc.vn/2014/10/15/22/25/1510-nhaQH%20(2).jpg" alt="Hạ tầng đồng bộ">
            <div class="horizontal-dark-overlay"></div>
            <div class="horizontal-card">
              <h4 class="scrollmation-card-title">Đột phá Hạ tầng đồng bộ</h4>
              <p class="scrollmation-card-text">Xác lập 3 đột phá chiến lược: Hoàn thiện thể chế kinh tế thị trường, phát triển nguồn nhân lực chất lượng cao và xây dựng kết cấu hạ tầng đồng bộ.</p>
            </div>
          </div>
          <!-- Slide 3 -->
          <div class="horizontal-slide">
            <img src="https://nld.mediacdn.vn/291774122806476800/2024/7/17/chot6vl17-7-1721220318710223099421.jpg" alt="Tăng trưởng chiều sâu">
            <div class="horizontal-dark-overlay"></div>
            <div class="horizontal-card">
              <h4 class="scrollmation-card-title">Chuyển đổi mô hình tăng trưởng</h4>
              <p class="scrollmation-card-text">Quyết tâm chuyển đổi mô hình tăng trưởng kinh tế từ chiều rộng (dựa vào tài nguyên) sang chiều sâu (dựa vào tri thức và khoa học công nghệ).</p>
            </div>
          </div>
        </div>
      </div>
    `;
    
    detailCoreIssues.appendChild(horizontalSection);
    
    const scrollContainer = document.querySelector('.detail-content-scroll');
    const track = horizontalSection.querySelector('.horizontal-track');
    
    const handleHorizontalScroll = () => {
      if (!horizontalSection.parentNode) {
        scrollContainer.removeEventListener('scroll', handleHorizontalScroll);
        return;
      }
      
      const rect = horizontalSection.getBoundingClientRect();
      const containerRect = scrollContainer.getBoundingClientRect();
      
      // Calculate how far we've scrolled inside this 400vh section
      const offset = containerRect.top - rect.top; 
      
      // Max scrollable distance = 400vh (rect.height) - 100vh (containerRect.height) = 300vh
      const maxScroll = rect.height - containerRect.height;
      
      if (offset >= 0 && offset <= maxScroll) {
        // Percentage of scroll inside this section (0 to 1)
        const progress = offset / maxScroll;
        // Move track from 0 to -200vw (since there are 3 slides, we only shift left by 2 slides)
        const translateX = -(progress * 200); 
        track.style.transform = `translateX(${translateX}vw)`;
      } else if (offset < 0) {
        track.style.transform = `translateX(0vw)`;
      } else {
        track.style.transform = `translateX(-200vw)`;
      }
    };
    
    scrollContainer.addEventListener('scroll', handleHorizontalScroll);
    
    // Initial check
    setTimeout(handleHorizontalScroll, 150);
  } else {
    // Standard list for other congresses
    data.coreIssues.forEach(issue => {
      const li = document.createElement('li');
      li.textContent = issue;
      detailCoreIssues.appendChild(li);
    });
  }
  
  // Render Historical Photo Exhibit Gallery
  const detailGallery = document.getElementById('detail-gallery');
  const detailGalleryContainer = document.getElementById('detail-gallery-container');
  
  if (data.gallery && data.gallery.length > 0) {
    detailGallery.innerHTML = '';
    detailGalleryContainer.style.display = 'block';
    
    data.gallery.forEach(item => {
      const card = document.createElement('div');
      card.className = 'magazine-gallery-card';
      card.innerHTML = `
        <div class="gallery-card-img-wrapper">
          <img src="${item.image}" alt="Hình ảnh tư liệu">
        </div>
        <p class="gallery-card-caption">${item.caption}</p>
      `;
      detailGallery.appendChild(card);
    });
  } else {
    detailGalleryContainer.style.display = 'none';
  }
  
  // Manage Navigation Buttons
  updateDetailNavigation(index);
  
  // Activate Overlay & disable background scroll
  detailOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function updateDetailNavigation(index) {
  // Previous Congress Button
  if (index > 0) {
    navBtnPrev.disabled = false;
    navPrevName.textContent = congressData[index - 1].name;
  } else {
    navBtnPrev.disabled = true;
    navPrevName.textContent = "Bắt đầu";
  }
  
  // Next Congress Button
  if (index < congressData.length - 1) {
    navBtnNext.disabled = false;
    navNextName.textContent = congressData[index + 1].name;
  } else {
    navBtnNext.disabled = true;
    navNextName.textContent = "Kết thúc";
  }
}

function closeDetail() {
  const clickedImg = document.getElementById('card-img-' + currentCongressIndex);
  
  if (clickedImg && currentCongressIndex >= 0) {
    // Ẩn nội dung detail ngay lập tức, chỉ để lại hiệu ứng ảnh thu nhỏ
    detailOverlay.style.opacity = '0';
    detailOverlay.style.transition = 'opacity 0.25s ease';
    
    const rect = clickedImg.getBoundingClientRect();
    
    const clone = document.createElement('div');
    clone.className = 'zoom-transition-clone';
    clone.style.position = 'fixed';
    clone.style.top = '0px';
    clone.style.left = '0px';
    clone.style.width = '100vw';
    clone.style.height = '100vh';
    clone.style.backgroundImage = clickedImg.style.backgroundImage;
    clone.style.backgroundSize = 'cover';
    clone.style.backgroundPosition = 'center';
    clone.style.borderRadius = '0px';
    clone.style.zIndex = '99999';
    // Đường cong chuẩn iOS
    clone.style.transition = 'all 0.75s cubic-bezier(0.16, 1, 0.3, 1)';
    clone.style.willChange = 'top, left, width, height, border-radius';
    document.body.appendChild(clone);
    
    // Thu nhỏ về block
    requestAnimationFrame(() => {
      clone.style.top = rect.top + 'px';
      clone.style.left = rect.left + 'px';
      clone.style.width = rect.width + 'px';
      clone.style.height = rect.height + 'px';
      clone.style.borderRadius = '36px';
    });
    
    setTimeout(() => {
      clone.remove();
      detailOverlay.classList.remove('active');
      detailOverlay.style.opacity = '';
      detailOverlay.style.transition = '';
      document.body.style.overflow = '';
    }, 750);
  } else {
    detailOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// --- THEME SWITCHER CONTROLLER ---
function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  if (savedTheme === 'light') {
    document.body.classList.remove('dark-theme');
    document.body.classList.add('light-theme');
  } else {
    document.body.classList.remove('light-theme');
    document.body.classList.add('dark-theme');
  }
}

function toggleTheme() {
  if (document.body.classList.contains('dark-theme')) {
    document.body.classList.remove('dark-theme');
    document.body.classList.add('light-theme');
    localStorage.setItem('theme', 'light');
  } else {
    document.body.classList.remove('light-theme');
    document.body.classList.add('dark-theme');
    localStorage.setItem('theme', 'dark');
  }
  // Re-draw chart on theme change to update colors correctly
  drawSVGChart(currentChartMode);
}

// --- YOUTUBE IFRAME PLAYER API ---
// This callback is called automatically by the YouTube IFrame API when ready
window.onYouTubeIframeAPIReady = function() {
  // Determine origin safely (file:// protocol returns 'null')
  const pageOrigin = (window.location.protocol === 'file:') 
    ? 'https://www.youtube.com' 
    : (window.location.origin || 'https://www.youtube.com');

  ytPlayer = new YT.Player('yt-player', {
    height: '200',
    width: '300',
    videoId: 's2tyOEQ19AY',   // Video ID from https://www.youtube.com/watch?v=s2tyOEQ19AY
    playerVars: {
      autoplay: 0,            // Do NOT autoplay automatically (browser policy)
      loop: 1,                // Loop the video/playlist
      playlist: 's2tyOEQ19AY', // Required for loop to work with single video
      controls: 0,            // Hide YouTube controls (we have our own)
      mute: 0,                // Unmuted by default
      iv_load_policy: 3,      // Hide video annotations
      modestbranding: 1,      // Minimal YouTube branding
      rel: 0,                 // Don't show related videos on end
      enablejsapi: 1          // Enable JS API control
    },
    events: {
      'onReady': function(event) {
        ytPlayerReady = true;
        event.target.setVolume(50); // Set initial volume to 50%
        console.log('YouTube player ready. Click "Âm nhạc" to play background music.');
      },
      'onError': function(event) {
        // YouTube error codes: 2=invalid param, 5=HTML5 error, 100=not found, 101/150=embed blocked
        const errorMessages = {
          2: 'Mã video không hợp lệ.',
          5: 'Lỗi trình phát HTML5.',
          100: 'Video không tồn tại hoặc đã bị xóa.',
          101: 'Video không cho phép nhúng.',
          150: 'Video không cho phép nhúng.'
        };
        const msg = errorMessages[event.data] || `Lỗi không xác định (${event.data}).`;
        console.warn('YouTube Player error:', msg);
        if (isMusicPlaying) {
          isMusicPlaying = false;
          audioToggleBtn.classList.remove('playing');
        }
      },
      'onStateChange': function(event) {
        // Sync play state with button UI
        if (event.data === YT.PlayerState.PLAYING) {
          isMusicPlaying = true;
          audioToggleBtn.classList.add('playing');
        } else if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED) {
          // Replay on ENDED since loop may not work for some regions
          if (event.data === YT.PlayerState.ENDED) {
            event.target.playVideo();
          }
        }
      }
    }
  });
};

// --- BACKGROUND MUSIC CONTROLLER ---
function toggleMusic() {
  if (!ytPlayerReady || !ytPlayer) {
    // YouTube player not yet initialized — show friendly message
    alert('Trình phát nhạc đang khởi động, vui lòng thử lại sau giây lát. (Cần kết nối Internet để phát nhạc YouTube.)');
    return;
  }

  if (isMusicPlaying) {
    ytPlayer.pauseVideo();
    isMusicPlaying = false;
    audioToggleBtn.classList.remove('playing');
  } else {
    ytPlayer.playVideo();
    isMusicPlaying = true;
    audioToggleBtn.classList.add('playing');
  }
}

// --- INTERACTIVE SVG CHART GENERATOR ---
function drawSVGChart(mode) {
  const container = document.getElementById('chart-svg-box');
  const width = container.clientWidth || 800;
  const height = 300;
  const paddingX = 65;
  const paddingY = 40;
  
  const data = chartData[mode];
  const maxVal = Math.max(...data.values);
  const minVal = 0;
  
  // Clear container
  container.innerHTML = '';
  
  // Create SVG element
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", "100%");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  
  // SVG Gradients
  const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
  
  // Theme dependent stroke gradient
  const isDark = document.body.classList.contains('dark-theme');
  const accentGold = isDark ? '#ffcc00' : '#b58c00';
  const flagRed = isDark ? '#d61a21' : '#be1e2d';
  
  defs.innerHTML = `
    <linearGradient id="chart-gradient" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${flagRed}" />
      <stop offset="60%" stop-color="${flagRed}" />
      <stop offset="100%" stop-color="${accentGold}" />
    </linearGradient>
    <linearGradient id="area-gradient" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${flagRed}" stop-opacity="0.25" />
      <stop offset="100%" stop-color="${flagRed}" stop-opacity="0.0" />
    </linearGradient>
  `;
  svg.appendChild(defs);
  
  // Generate Points coords
  const points = data.values.map((val, idx) => {
    const x = paddingX + (idx / (data.values.length - 1)) * (width - 2 * paddingX);
    // Logarithmic scale for members to make early data visible, linear scale for delegates
    let ratio;
    if (mode === 'members') {
      // Logarithmic representation because member difference is huge (600 vs 5.1M)
      const logMin = Math.log10(600);
      const logMax = Math.log10(5100000);
      const logVal = Math.log10(Math.max(val, 600));
      ratio = (logVal - logMin) / (logMax - logMin);
    } else {
      ratio = val / maxVal;
    }
    const y = height - paddingY - ratio * (height - 2 * paddingY);
    return { x, y, value: val, label: data.labels[idx], year: data.years[idx] };
  });
  
  // Draw Grid Lines (Horizontal Grid)
  const gridTicks = 4;
  for (let i = 0; i <= gridTicks; i++) {
    const ratio = i / gridTicks;
    const y = paddingY + ratio * (height - 2 * paddingY);
    
    // Grid line
    const gridLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
    gridLine.setAttribute("x1", paddingX);
    gridLine.setAttribute("y1", y);
    gridLine.setAttribute("x2", width - paddingX);
    gridLine.setAttribute("y2", y);
    gridLine.setAttribute("class", "chart-grid-line");
    svg.appendChild(gridLine);
    
    // Y-Axis Labels
    const yText = document.createElementNS("http://www.w3.org/2000/svg", "text");
    yText.setAttribute("x", paddingX - 12);
    yText.setAttribute("y", y + 4);
    yText.setAttribute("text-anchor", "end");
    yText.setAttribute("class", "chart-axis-text");
    
    let displayVal;
    if (mode === 'members') {
      // Corresponding mapped logarithmic values
      if (i === 4) displayVal = "600";
      else if (i === 3) displayVal = "20K";
      else if (i === 2) displayVal = "400K";
      else if (i === 1) displayVal = "1.5M";
      else displayVal = "5.1M";
    } else {
      displayVal = Math.round(maxVal - ratio * maxVal).toString();
    }
    yText.textContent = displayVal;
    svg.appendChild(yText);
  }
  
  // Draw X-Axis Labels (Roman Numerals of Congresses)
  points.forEach(pt => {
    const xText = document.createElementNS("http://www.w3.org/2000/svg", "text");
    xText.setAttribute("x", pt.x);
    xText.setAttribute("y", height - paddingY + 22);
    xText.setAttribute("text-anchor", "middle");
    xText.setAttribute("class", "chart-axis-text");
    xText.textContent = pt.label;
    svg.appendChild(xText);
  });
  
  // Draw Area Path
  let dArea = `M ${points[0].x} ${height - paddingY} `;
  points.forEach(pt => {
    dArea += `L ${pt.x} ${pt.y} `;
  });
  dArea += `L ${points[points.length - 1].x} ${height - paddingY} Z`;
  
  const areaPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
  areaPath.setAttribute("d", dArea);
  areaPath.setAttribute("class", "chart-area");
  svg.appendChild(areaPath);
  
  // Draw Line Path
  let dLine = `M ${points[0].x} ${points[0].y} `;
  for (let i = 1; i < points.length; i++) {
    dLine += `L ${points[i].x} ${points[i].y} `;
  }
  
  const linePath = document.createElementNS("http://www.w3.org/2000/svg", "path");
  linePath.setAttribute("d", dLine);
  linePath.setAttribute("class", "chart-line");
  svg.appendChild(linePath);
  
  // Draw Interactive Dots
  const tooltip = document.getElementById('chart-tooltip');
  points.forEach((pt, idx) => {
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.setAttribute("cx", pt.x);
    dot.setAttribute("cy", pt.y);
    dot.setAttribute("r", "6");
    dot.setAttribute("class", "chart-dot");
    
    // Tooltip Interactions
    dot.addEventListener('mouseenter', (e) => {
      const formattedVal = pt.value.toLocaleString('vi-VN');
      const suffix = mode === 'members' ? ' Đảng viên' : ' Đại biểu';
      
      tooltip.innerHTML = `
        <div style="font-weight: 700; color: ${accentGold}; font-size: 0.9rem;">Đại hội lần thứ ${pt.label} (${pt.year})</div>
        <div style="margin-top: 4px; font-weight: 600;">Số lượng: <span style="color: #fff; font-weight: 800;">${formattedVal}${suffix}</span></div>
      `;
      
      // Calculate coordinates relative to container
      const containerRect = container.getBoundingClientRect();
      const dotX = pt.x;
      const dotY = pt.y;
      
      tooltip.style.left = `${(dotX / width) * 100}%`;
      tooltip.style.top = `${(dotY / height) * 100 - 10}%`;
      tooltip.style.opacity = '1';
      tooltip.style.transform = 'translate(-50%, -100%) scale(1.0)';
    });
    
    dot.addEventListener('mouseleave', () => {
      tooltip.style.opacity = '0';
      tooltip.style.transform = 'translate(-50%, -100%) scale(0.9)';
    });
    
    // Jump to congress detail on dot click!
    dot.addEventListener('click', () => {
      openDetail(idx);
    });
    
    svg.appendChild(dot);
  });
  
  container.appendChild(svg);
}

// Switch between tabs in Data Insights
window.switchChart = function(mode) {
  currentChartMode = mode;
  
  // Update Tab active classes
  const tabMembers = document.getElementById('tab-members');
  const tabDelegates = document.getElementById('tab-delegates');
  
  if (mode === 'members') {
    tabMembers.classList.add('active');
    tabDelegates.classList.remove('active');
  } else {
    tabDelegates.classList.add('active');
    tabMembers.classList.remove('active');
  }
  
  // Update Analysis Texts
  const textInfo = document.getElementById('chart-analysis-text');
  const factGrowth = document.getElementById('fact-growth');
  const factMaxLabel = document.getElementById('fact-delegates-max');
  
  textInfo.textContent = chartData[mode].analysis;
  factGrowth.textContent = chartData[mode].growth;
  factMaxLabel.textContent = mode === 'members' ? "5.1M+" : "1.587";
  
  // Redraw
  drawSVGChart(mode);
};

// --- BIND INTERACTION EVENTS ---
function bindEvents() {
  // Audio controls
  audioToggleBtn.addEventListener('click', toggleMusic);
  
  // Theme switcher
  themeToggleBtn.addEventListener('click', toggleTheme);
  
  // Detail Overlay triggers
  closeOverlayBtn.addEventListener('click', closeDetail);
  detailOverlayCloseBackdrop.addEventListener('click', closeDetail);
  
  // Overlay Next/Prev Navigation
  navBtnPrev.addEventListener('click', () => {
    if (currentCongressIndex > 0) {
      // Smooth out detail load
      detailOverlay.classList.remove('active');
      setTimeout(() => {
        openDetail(currentCongressIndex - 1);
      }, 250);
    }
  });
  
  navBtnNext.addEventListener('click', () => {
    if (currentCongressIndex < congressData.length - 1) {
      detailOverlay.classList.remove('active');
      setTimeout(() => {
        openDetail(currentCongressIndex + 1);
      }, 250);
    }
  });
  
  navBtnHome.addEventListener('click', closeDetail);
  
  // Keypress keyboard accessibility (Esc for close, Arrow Left/Right for Nav)
  window.addEventListener('keydown', (e) => {
    if (detailOverlay.classList.contains('active')) {
      if (e.key === 'Escape') {
        closeDetail();
      } else if (e.key === 'ArrowLeft' && currentCongressIndex > 0) {
        detailOverlay.classList.remove('active');
        setTimeout(() => openDetail(currentCongressIndex - 1), 250);
      } else if (e.key === 'ArrowRight' && currentCongressIndex < congressData.length - 1) {
        detailOverlay.classList.remove('active');
        setTimeout(() => openDetail(currentCongressIndex + 1), 250);
      }
    }
  });

  // Handle Scroll Progress inside detailed view
  const scrollContainer = document.querySelector('.detail-content-scroll');
  const progressBar = document.getElementById('detail-scroll-progress');
  if (scrollContainer && progressBar) {
    scrollContainer.addEventListener('scroll', () => {
      const scrollTop = scrollContainer.scrollTop;
      const scrollHeight = scrollContainer.scrollHeight - scrollContainer.clientHeight;
      const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
      progressBar.style.width = `${progress}%`;
    });
  }
  
  // Handle Window Resize for responsive charts
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      drawSVGChart(currentChartMode);
    }, 150);
  });
}

// --- INITIALIZE APPLICATION ---
function init() {
  initTheme();
  renderHomeGrid();
  bindEvents();
  
  // Initialize IntersectionObserver for Scrollmation (Apple style)
  initScrollmationObserver();
  
  // Delayed initial drawing of chart to ensure client container widths are calculated
  setTimeout(() => {
    drawSVGChart(currentChartMode);
  }, 100);
}

// Apple Watch Style Scrollmation trigger
function initScrollmationObserver() {
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -10% 0px', // Trigger hơi sớm so với mép dưới màn hình
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        // Tuỳ chọn: ngưng observe nếu chỉ muốn diễn ra 1 lần
        // obs.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.reveal-on-scroll').forEach(el => {
    observer.observe(el);
  });
}

// Load Application
window.addEventListener('DOMContentLoaded', init);
