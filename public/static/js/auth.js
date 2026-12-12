import { supabase } from './session.js';


// ==================================================
// LOGIN ELEMENTS
// ==================================================

const loginForm =
    document.querySelector('#login-form');

const loginButton =
    document.querySelector('#login-button');

const loginMessage =
    document.querySelector('#login-message');


// ==================================================
// ARTIST LOGIN
// ==================================================

loginForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const email =
        document.querySelector('#email').value.trim();

    const password =
        document.querySelector('#password').value;

    loginButton.disabled = true;

    loginButton.textContent = 'Signing in...';

    loginMessage.textContent = '';

    try {

        // AUTHENTICATE ARTIST

        const { data, error } =
            await supabase.auth.signInWithPassword({
                email,
                password
            });

        if (error) {

            throw new Error(
                'Unable to sign in. Check your email and password.'
            );

        }


        // FIND THE ARTIST'S ASSIGNED ROOM

        const {
            data: artist,
            error: artistError
        } = await supabase

            .from('artists')

            .select('id, name')

            .eq('user_id', data.user.id)

            .single();


        // CHECK ROOM ASSIGNMENT

        if (artistError || !artist) {

            await supabase.auth.signOut();

            throw new Error(
                'No exhibition room is assigned to this account.'
            );

        }


        // LOGIN SUCCESSFUL

        loginMessage.style.color = '#28734d';

        loginMessage.textContent =
            `Welcome, ${artist.name}!`;


        // REDIRECT TO ARTIST ROOM

        window.location.href =
            `/museum?room=${encodeURIComponent(artist.id)}`;


    } catch (error) {

        loginMessage.style.color = '#b33a3a';

        loginMessage.textContent =
            error.message;

    } finally {

        loginButton.disabled = false;

        loginButton.textContent = 'Sign In';

    }

});
