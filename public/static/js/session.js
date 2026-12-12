
import { createClient } from
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';


// ==================================================
// SUPABASE CONFIGURATION
// ==================================================

const config = JSON.parse(
    document.querySelector('#supabase-config').textContent
);

export const supabase = createClient(
    config.url,
    config.key
);


// ==================================================
// CURRENT ARTIST
// ==================================================

export let currentUser = null;

export let currentArtist = null;


// ==================================================
// CHECK AUTHENTICATION
// ==================================================

export async function checkArtistSession() {

    currentUser = null;
    currentArtist = null;

    const { data, error } =
        await supabase.auth.getUser();

    if (error || !data.user) {

        updateNavigation();

        return null;

    }

    currentUser = data.user;


    // FIND THE ARTIST'S ASSIGNED ROOM

    const {
        data: artist,
        error: artistError
    } = await supabase

        .from('artists')

        .select('id, name')

        .eq('user_id', currentUser.id)

        .maybeSingle();


    if (!artistError && artist) {

        currentArtist = artist;

    }

    updateNavigation();

    return currentArtist;

}


// ==================================================
// CHECK ROOM OWNERSHIP
// ==================================================

export function ownsRoom(roomId) {

    return Boolean(

        currentUser &&

        currentArtist &&

        String(currentArtist.id) === String(roomId)

    );

}


// ==================================================
// UPDATE NAVIGATION
// ==================================================

function updateNavigation() {

    const loginLink =
        document.querySelector('#nav-artist-login');

    const myRoomLink =
        document.querySelector('#nav-my-room');

    const logoutButton =
        document.querySelector('#nav-logout');


    if (loginLink) {

        loginLink.hidden = Boolean(currentUser);

    }


    if (myRoomLink) {

        myRoomLink.hidden = !currentArtist;

        if (currentArtist) {

            myRoomLink.href =

                '/museum?room=' +

                encodeURIComponent(currentArtist.id);

        }

    }


    if (logoutButton) {

        logoutButton.hidden = !currentUser;

    }

}


// ==================================================
// LOGOUT
// ==================================================

document.querySelector('#nav-logout')
    ?.addEventListener('click', async () => {

        const { error } =
            await supabase.auth.signOut();

        if (error) {

            alert('Unable to log out. Please try again.');

            return;

        }

        window.location.assign('/');

    });


// ==================================================
// INITIALIZE AUTHENTICATION
// ==================================================

export const sessionReady = checkArtistSession();


supabase.auth.onAuthStateChange((event) => {

    if (event === 'SIGNED_OUT') {

        currentUser = null;

        currentArtist = null;

        updateNavigation();

    }

});
