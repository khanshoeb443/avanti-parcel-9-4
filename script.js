/* Header Background Change on Scroll */
const scrollHeader = () => {
    const header = document.getElementById('header')
    // When the scroll is greater than 50 viewport height, add the scroll-header class to the header tag
    this.scrollY >= 50 ? header.classList.add('scrolled') 
                       : header.classList.remove('scrolled')
}
window.addEventListener('scroll', scrollHeader)

/* Scroll Sections Active Link */
const sections = document.querySelectorAll('section[id]')

const scrollActive = () => {
    const scrollY = window.pageYOffset

    sections.forEach(current => {
        const sectionHeight = current.offsetHeight,
              sectionTop = current.offsetTop - 58,
              sectionId = current.getAttribute('id'),
              sectionsClass = document.querySelector('.nav__menu a[href*=' + sectionId + ']')

        if(scrollY > sectionTop && scrollY <= sectionTop + sectionHeight){
            sectionsClass.classList.add('active-link')
        }else{
            sectionsClass.classList.remove('active-link')
        }                                                    
    })
}
window.addEventListener('scroll', scrollActive)

/* Simple Mobile Menu Toggle */
const navToggle = document.getElementById('nav-toggle'),
      navMenu = document.getElementById('nav-menu')

if(navToggle){
    navToggle.addEventListener('click', () =>{
        navMenu.classList.toggle('show-menu')
    })
}

/* Simple Animation on Scroll (Optional) */
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if(entry.isIntersecting) {
            entry.target.classList.add('animate-in')
        }
    })
}, { threshold: 0.1 })

document.querySelectorAll('.card, .section__title, .hero__data, .hero__tracking-box').forEach(el => observer.observe(el))

/* Banner Slider Logic */
const slides = document.querySelectorAll('.slide')
const dots = document.querySelectorAll('.dot')
const prevBtn = document.getElementById('prevSlide')
const nextBtn = document.getElementById('nextSlide')
let currentSlide = 0

const showSlide = (n) => {
    slides.forEach(slide => slide.classList.remove('active'))
    dots.forEach(dot => dot.classList.remove('active'))
    
    currentSlide = (n + slides.length) % slides.length
    slides[currentSlide].classList.add('active')
    dots[currentSlide].classList.add('active')
}

if(nextBtn) {
    nextBtn.addEventListener('click', () => showSlide(currentSlide + 1))
    prevBtn.addEventListener('click', () => showSlide(currentSlide - 1))
    
    dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => showSlide(idx))
    })

    // Auto-play
    setInterval(() => showSlide(currentSlide + 1), 6000)
}

/* Real API Tracking Integration */
const trackingForm = document.getElementById('trackingForm')
const trackingInput = document.getElementById('trackingInput')
const trackingResult = document.getElementById('trackingResult')

if(trackingForm) {
    trackingForm.addEventListener('submit', async (e) => {
        e.preventDefault()
        const awb = trackingInput.value.trim()
        
        if(!awb) return

        // Show loading state
        trackingResult.innerHTML = `<div class="tracking__spinner"></div> <span style="color: #666; font-weight: 600;">Connecting to Avanti Cloud...</span>`
        trackingResult.classList.add('active')

        try {
            // API endpoint provided by user
            const url = `https://avanti.flexycargo.com/FreightTrackingAPI/Api/v1/TrackConsignment?lstAWB=${encodeURIComponent(awb)}&Status=F`
            
            // Removing Content-Type from GET to avoid unnecessary preflight (CORS)
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'X-APPKEY': '3UTihIfpv0RXQcGVmwCuwn23uVZR9tL7OLnaLckFw1FHsNf1zvlhrvsa5lcslL9H'
                }
            })

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Server Error: ${response.status} - ${errorText}`);
            }

            const data = await response.json()
            console.log('Tracking Data:', data)

            if (data && (Array.isArray(data) && data.length > 0)) {
                const latest = data[0] // Assuming first is latest or contains status
                trackingResult.innerHTML = `
                    <div class="tracking__status-box">
                        <div class="tracking__status-label">AWB: ${awb}</div>
                        <div class="tracking__status-val">📦 ${latest.StatusName || latest.Status || 'In Transit'}</div>
                        <p style="font-size: 0.85rem; margin-top: 8px; color: #444;">
                            <strong>Latest Update:</strong> ${latest.Details || latest.Remarks || 'Shipment is being processed.'}
                        </p>
                        <p style="font-size: 0.75rem; color: #888; margin-top: 5px;">
                            ${latest.DateTime || latest.Date || ''} | ${latest.Location || 'Global Gateway'}
                        </p>
                    </div>
                `
            } else if (data && data.Status) {
                // Handling single object response
                trackingResult.innerHTML = `
                    <div class="tracking__status-box">
                        <div class="tracking__status-label">AWB: ${awb}</div>
                        <div class="tracking__status-val">📦 ${data.Status}</div>
                        <p style="font-size: 0.85rem; margin-top: 8px; color: #444;">${data.Details || 'Updated.'}</p>
                    </div>
                `
            } else {
                trackingResult.innerHTML = `<span style="color: #d35400; font-weight: 700;">No record found for "${awb}". Please verify your Tracking ID.</span>`
            }

        } catch (error) {
            console.error('Tracking Integration Error:', error)
            trackingResult.innerHTML = `
                <div style="color: #e74c3c;">
                    <span style="font-weight: 700;">Connection Issue:</span><br>
                    <span style="font-size: 0.8rem;">${error.message}</span><br>
                    <p style="font-size: 0.7rem; color: #666; margin-top: 5px;">
                        Tip: Check browser console (F12) for CORS errors.
                    </p>
                </div>
            `
        }
    })
}

