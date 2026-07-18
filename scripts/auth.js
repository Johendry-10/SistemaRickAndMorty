document.addEventListener('DOMContentLoaded', () => {
    // 1. Capturamos las secciones HTML
    const loginSection = document.getElementById('login-section');
    const registerSection = document.getElementById('register-section');
    const recoverySection = document.getElementById('recovery-section');

    // 2. Capturamos los botones de navegación entre vistas
    const btnShowRegister = document.getElementById('show-register');
    const btnShowRecovery = document.getElementById('show-recovery');


        // Registro del Service Worker para funcionamiento Offline
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('Service Worker registrado con éxito:', registration.scope);
                })
                .catch(error => {
                    console.log('Fallo al registrar el Service Worker:', error);
                });
        });
    }

    // ==========================================
    // SISTEMA DE ERRORES EN LÍNEA
    // ==========================================

    // Función para mostrar el error debajo de un input específico
    const showError = (inputId, message) => {
        const inputElement = document.getElementById(inputId);
        inputElement.classList.add('input-error');
        
        const group = inputElement.closest('.input-group');
        
        let errorSpan = group.querySelector('.error-message');
        if (!errorSpan) {
            errorSpan = document.createElement('span');
            errorSpan.className = 'error-message';
            group.appendChild(errorSpan);
        }
        errorSpan.textContent = message;
    };

    const clearErrors = () => {
        document.querySelectorAll('.input-error').forEach(input => {
            input.classList.remove('input-error');
        });
        document.querySelectorAll('.error-message').forEach(span => {
            span.remove();
        });
    };

    document.querySelectorAll('input').forEach(input => {
        input.addEventListener('input', () => {
            input.classList.remove('input-error');
            const group = input.closest('.input-group');
            if (group) {
                const errorSpan = group.querySelector('.error-message');
                if (errorSpan) errorSpan.remove();
            }
        });
    });

    // 3. Función para cambiar vistas
    const showSection = (sectionToShow) => {
        loginSection.style.display = 'none';
        registerSection.style.display = 'none';
        recoverySection.style.display = 'none';
        sectionToShow.style.display = 'block';
    };

    btnShowRegister.addEventListener('click', () => showSection(registerSection));
    btnShowRecovery.addEventListener('click', () => showSection(recoverySection));

    // --- LÓGICA DE INTERFAZ (Iconos) ---

    const backToLoginIcons = document.querySelectorAll('.back-to-login');
    backToLoginIcons.forEach(btn => {
        btn.addEventListener('click', () => {
            resetRecoveryForm(); 
            showSection(loginSection);
        });
    });

    // 2. Lógica para mostrar/ocultar contraseña (Icono Ojo)
    const togglePasswordIcons = document.querySelectorAll('.toggle-password');
    
    togglePasswordIcons.forEach(icon => {
        icon.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const passwordInput = document.getElementById(targetId);

            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                this.textContent = 'visibility_off'; 
            } else {
                passwordInput.type = 'password';
                this.textContent = 'visibility'; 
            }
        });
    });

    // --- LÓGICA DE LOCALSTORAGE ---

    // Función auxiliar para obtener los usuarios guardados
    const getUsers = () => {
        const users = localStorage.getItem('rickAndMortyUsers');
        return users ? JSON.parse(users) : [];
    };

    // 4. Registro de Usuario
    const registerForm = document.getElementById('register-form');
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors(); 

        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        
        const users = getUsers();

        if (users.find(user => user.email === email)) {
            showError('reg-email', 'Este correo ya está registrado.');
            return;
        }

        users.push({ name, email, password });
        localStorage.setItem('rickAndMortyUsers', JSON.stringify(users));

        alert('Registro exitoso. Ahora puedes iniciar sesión.');
        registerForm.reset();
        showSection(loginSection);
    });

    // 5. Inicio de Sesión
    const loginForm = document.getElementById('login-form');
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors();

        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const users = getUsers();

        const validUser = users.find(user => user.email === email && user.password === password);

        if (validUser) {
            sessionStorage.setItem('loggedInUser', JSON.stringify(validUser));
            window.location.href = 'html/personajes.html';
        } else {
            showError('login-email', 'Correo o contraseña incorrectos.');
            showError('login-password', 'Correo o contraseña incorrectos.');
        }
    });

    // 6. Recuperación de Contraseña (Flujo de dos pasos)
    const recoveryForm = document.getElementById('recovery-form');
    const step1Email = document.getElementById('step-1-email');
    const step2Passwords = document.getElementById('step-2-passwords');
    const recoveryBtn = document.getElementById('recovery-btn');
    const recoveryInstructions = document.getElementById('recovery-instructions');
    
    let currentRecoveryUserIndex = -1; 
    let recoveryStep = 1; 

    const resetRecoveryForm = () => {
        if(recoveryForm) recoveryForm.reset();
        recoveryStep = 1;
        if(step1Email) step1Email.style.display = 'block';
        if(step2Passwords) step2Passwords.style.display = 'none';
        if(recoveryBtn) recoveryBtn.textContent = 'Siguiente';
        if(recoveryInstructions) recoveryInstructions.textContent = 'Ingresa tu correo para buscar tu cuenta.';
        
        document.getElementById('rec-new-password').required = false;
        document.getElementById('rec-confirm-password').required = false;
    };

    recoveryForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const users = getUsers();

        if (recoveryStep === 1) {
            // PASO 1: Validar si el correo existe
            const email = document.getElementById('rec-email').value;
            currentRecoveryUserIndex = users.findIndex(user => user.email === email);

            if (currentRecoveryUserIndex !== -1) {
                
                recoveryStep = 2;
                step1Email.style.display = 'none'; 
                step2Passwords.style.display = 'block'; 
                
                recoveryBtn.textContent = 'Restablecer'; 
                recoveryInstructions.textContent = 'Crea tu nueva contraseña.';
                
                document.getElementById('rec-new-password').required = true;
                document.getElementById('rec-confirm-password').required = true;
            } else {
                showError('rec-email', 'No encontramos ninguna cuenta asociada a este correo.');
            }

        } else if (recoveryStep === 2) {
            // PASO 2: Validar y guardar la nueva contraseña
            const newPassword = document.getElementById('rec-new-password').value;
            const confirmPassword = document.getElementById('rec-confirm-password').value;

            clearErrors(); 

            // 1. Primero validamos la longitud (menor a 6 caracteres)
            if (newPassword.length < 6) {
                showError('rec-new-password', 'La contraseña debe tener al menos 6 caracteres.');
                return;
            }

            // 2. Luego validamos que ambas contraseñas coincidan
            if (newPassword !== confirmPassword) {
                showError('rec-confirm-password', 'Las contraseñas no coinciden. Inténtalo de nuevo.');
                return; 
            }

            // Si pasa ambas validaciones, guardamos la contraseña
            users[currentRecoveryUserIndex].password = newPassword;
            localStorage.setItem('rickAndMortyUsers', JSON.stringify(users));
            
            alert('¡Éxito! Tu contraseña ha sido actualizada correctamente. Ya puedes iniciar sesión.');
            resetRecoveryForm();
            showSection(loginSection); 
        }
    });
});