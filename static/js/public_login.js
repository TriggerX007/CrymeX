function toggleView(e, target) {
    e.preventDefault();
    const card = document.querySelector('.card');
    
    if (target === 'register') {
        card.classList.add('flipped');
        window.history.replaceState(null, '', '/register/public');
    } else {
        card.classList.remove('flipped');
        window.history.replaceState(null, '', '/login/public');
    }
}