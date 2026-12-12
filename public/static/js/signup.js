import { supabase } from './session.js';


// ==================================================
// SIGN UP ELEMENTS
// ==================================================

const signupForm =
    document.querySelector('#signup-form');

const signupButton =
    document.querySelector('#signup-button');

const signupMessage =
    document.querySelector('#signup-message');


// ==================================================
// ARTIST REGISTRATION
// ==================================================

signupForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const fullName =
        document.querySelector('#full-name').value.trim();

    const email =
        document.querySelector('#email').value.trim();

    const password =
        document.querySelector('#password').value;

    const confirmPassword =
        document.querySelector('#confirm-password').value;


    signupMessage.style.color = '#b33a3a';


    // ==================================================
    // VALIDATE INPUTS
    // ==================================================

    if (!fullName || fullName.length > 100) {

        signupMessage.textContent =
            'Please enter a valid artist name.';

        return;
    }

    if (password.length < 8) {

        signupMessage.textContent =
            'Password must contain at least 8 characters.';

        return;
    }

    if (password !== confirmPassword) {

        signupMessage.textContent =
            'Passwords do not match.';

        return;
    }


    signupButton.disabled = true;

    signupButton.textContent = 'Creating account...';

    signupMessage.textContent = '';


    try {

        // ==================================================
        // CREATE SUPABASE AUTH ACCOUNT
        // ==================================================

        const { data, error } =
            await supabase.auth.signUp({

                email,
                password,

                options: {

                    data: {
                        full_name: fullName
                    },

                    emailRedirectTo:
                        `${window.location.origin}/login`

                }

            });

        if (error) {

            throw error;
        }


        // ==================================================
        // CHECK AUTHENTICATED SESSION
        // ==================================================

        if (!data.user || !data.session) {

            throw new Error(
                'No authenticated session was created. ' +
                'If you already have an account, please sign in.'
            );

        }


        // ==================================================
        // SUBMIT ARTIST APPLICATION
        // ==================================================

        const { error: applicationError } =
            await supabase
                .from('artist_applications')
                .insert({

                    user_id: data.user.id,

                    full_name: fullName

                });

        if (applicationError) {

            await supabase.auth.signOut();

            throw new Error(
                'Account created, but application submission failed: ' +
                applicationError.message
            );

        }


        // ==================================================
        // SIGN OUT WHILE WAITING FOR APPROVAL
        // ==================================================

        await supabase.auth.signOut();


        // ==================================================
        // SUCCESS MESSAGE
        // ==================================================

        signupMessage.style.color = '#28734d';

        signupMessage.textContent =
            'Account created successfully! ' +
            'Your artist application has been submitted. ' +
            'Please wait for administrator approval.';


        signupForm.reset();


    } catch (error) {

        console.error('Registration error:', error);

        signupMessage.style.color = '#b33a3a';

        signupMessage.textContent = error.message;


    } finally {

        signupButton.disabled = false;

        signupButton.textContent = 'Create Account';

    }

});