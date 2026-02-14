// JavaScript principal para el sitio

// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    console.log('Sitio cargado con amor ❤️');
    
    // Añadir efecto de entrada suave a las tarjetas
    const cards = document.querySelectorAll('.card');
    
    // Observador de intersección para animar las tarjetas cuando aparecen en pantalla
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '0';
                entry.target.style.transform = 'translateY(20px)';
                
                setTimeout(() => {
                    entry.target.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, 100);
                
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    cards.forEach(card => {
        observer.observe(card);
    });
    
    // Añadir efecto de partículas de corazones (opcional)
    createHeartParticles();
});

// Función para crear partículas de corazones flotantes
function createHeartParticles() {
    const particleCount = 10;
    
    for (let i = 0; i < particleCount; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.textContent = '❤️';
            heart.style.position = 'fixed';
            heart.style.left = Math.random() * 100 + '%';
            heart.style.top = '100%';
            heart.style.fontSize = (Math.random() * 20 + 10) + 'px';
            heart.style.opacity = '0.6';
            heart.style.pointerEvents = 'none';
            heart.style.zIndex = '1000';
            heart.style.transition = 'all 5s linear';
            
            document.body.appendChild(heart);
            
            setTimeout(() => {
                heart.style.top = '-10%';
                heart.style.opacity = '0';
            }, 100);
            
            setTimeout(() => {
                heart.remove();
            }, 5100);
        }, i * 3000);
    }
}

// Función para añadir más interactividad en el futuro
function addInteractiveFeatures() {
    // Aquí se pueden añadir más características interactivas
    // como galerías de fotos, reproductores de música, etc.
}
