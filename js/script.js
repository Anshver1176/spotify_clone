console.log("Lets write JavaScript");

let currentSong = new Audio();
let songs = [];
let currFolder;


// ==========================================
// FORMAT TIME
// ==========================================

function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    const formattedMinutes = String(minutes).padStart(2, "0");
    const formattedSeconds = String(remainingSeconds).padStart(2, "0");

    return `${formattedMinutes}:${formattedSeconds}`;
}


// ==========================================
// GET SONGS
// ==========================================

async function getSongs(folder) {

    currFolder = folder;

    try {

        let a = await fetch(`${folder}/`);

        if (!a.ok) {
            console.error("Could not load folder:", folder);
            return [];
        }

        let response = await a.text();

        let div = document.createElement("div");
        div.innerHTML = response;

        let as = div.getElementsByTagName("a");

        songs = [];


        for (let element of as) {

            // Get href
            let href = element.getAttribute("href");

            if (!href) {
                continue;
            }

            // Decode URL
            href = decodeURIComponent(href);

            // Convert Windows backslashes to /
            href = href.replace(/\\/g, "/");

            console.log("Found:", href);


            // Check MP3
            if (href.toLowerCase().endsWith(".mp3")) {

                // Get only filename
                let songName = href
                    .split("/")
                    .filter(Boolean)
                    .pop();

                if (songName) {
                    songs.push(songName);
                }
            }
        }


        console.log("Songs:", songs);


        // ==========================================
        // DISPLAY SONG LIST
        // ==========================================

        let songUL = document
            .querySelector(".songList")
            .getElementsByTagName("ul")[0];

        songUL.innerHTML = "";


        for (const song of songs) {

            songUL.innerHTML += `
                <li>

                    <img
                        class="invert"
                        width="34"
                        src="img/music.svg"
                        alt="music">

                    <div class="info">

                        <div>${song}</div>

                        <div>Harry</div>

                    </div>

                    <div class="playnow">

                        <span>Play Now</span>

                        <img
                            class="invert"
                            src="img/play.svg"
                            alt="play">

                    </div>

                </li>
            `;
        }


        // ==========================================
        // SONG CLICK
        // ==========================================

        Array.from(
            document
                .querySelector(".songList")
                .getElementsByTagName("li")
        ).forEach(e => {

            e.addEventListener("click", () => {

                let track = e
                    .querySelector(".info")
                    .firstElementChild
                    .innerHTML
                    .trim();

                playMusic(track);

            });

        });


        return songs;

    } catch (error) {

        console.error("Error getting songs:", error);

        return [];

    }
}


// ==========================================
// PLAY MUSIC
// ==========================================

function playMusic(track, pause = false) {

    if (!track) {
        console.error("No track selected");
        return;
    }


    // Encode filename so spaces work correctly
    currentSong.src =
        `${currFolder}/${encodeURIComponent(track)}`;


    console.log("Playing:", currentSong.src);


    if (!pause) {

        currentSong.play()
            .then(() => {
                play.src = "img/pause.svg";
            })
            .catch(error => {
                console.error("Could not play song:", error);
            });

    }


    document.querySelector(".songinfo").innerHTML =
        decodeURIComponent(track);

    document.querySelector(".songtime").innerHTML =
        "00:00 / 00:00";
}


// ==========================================
// DISPLAY ALBUMS
// ==========================================

async function displayAlbums() {

    console.log("displaying albums");

    try {

        let a = await fetch("songs/");

        if (!a.ok) {
            console.error("Could not load songs folder");
            return;
        }

        let response = await a.text();

        let div = document.createElement("div");
        div.innerHTML = response;

        let anchors = div.getElementsByTagName("a");

        let cardContainer =
            document.querySelector(".cardContainer");

        cardContainer.innerHTML = "";


        // ==========================================
        // FIND ALBUM FOLDERS
        // ==========================================

        for (let e of anchors) {

            let href = e.getAttribute("href");

            if (!href) {
                continue;
            }


            // Decode URL
            href = decodeURIComponent(href);


            // Convert Windows paths to normal web paths
            href = href.replace(/\\/g, "/");


            console.log("Raw folder path:", href);


            // We only want folders
            if (!href.endsWith("/")) {
                continue;
            }


            // Get folder name
            let parts = href
                .split("/")
                .filter(Boolean);

            let folder = parts[parts.length - 1];


            // Ignore invalid folders
            if (
                !folder ||
                folder === "." ||
                folder === ".."
            ) {
                continue;
            }


            console.log("Album folder:", folder);


            // ==========================================
            // GET INFO.JSON
            // ==========================================

            try {

                let info = await fetch(
                    `songs/${encodeURIComponent(folder)}/info.json`
                );


                if (!info.ok) {

                    console.error(
                        `info.json not found for ${folder}`
                    );

                    continue;
                }


                let data = await info.json();


                // ==========================================
                // CREATE ALBUM CARD
                // ==========================================

                cardContainer.innerHTML += `

                    <div
                        data-folder="${folder}"
                        class="card">

                        <div class="play">

                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg">

                                <path
                                    d="M5 20V4L19 12L5 20Z"
                                    stroke="#141B34"
                                    fill="#000"
                                    stroke-width="1.5"
                                    stroke-linejoin="round"/>

                            </svg>

                        </div>


                        <img
                            src="songs/${encodeURIComponent(folder)}/cover.jpg"
                            alt="cover">


                        <h2>${data.title}</h2>

                        <p>${data.description}</p>

                    </div>

                `;

            } catch (error) {

                console.error(
                    `Error loading ${folder}:`,
                    error
                );

            }
        }


        // ==========================================
        // ALBUM CLICK
        // ==========================================

        Array.from(
            document.getElementsByClassName("card")
        ).forEach(card => {

            card.addEventListener("click", async () => {

                console.log(
                    "Fetching Songs from:",
                    card.dataset.folder
                );


                songs = await getSongs(
                    `songs/${card.dataset.folder}`
                );


                if (songs.length > 0) {

                    playMusic(songs[0]);

                } else {

                    console.log(
                        "No songs found in this album"
                    );

                }

            });

        });


    } catch (error) {

        console.error(
            "Error displaying albums:",
            error
        );

    }
}


// ==========================================
// MAIN
// ==========================================

async function main() {


    // ==========================================
    // LOAD DEFAULT NCS SONGS
    // ==========================================

    await getSongs("songs/ncs");


    if (songs.length > 0) {

        playMusic(
            songs[0],
            true
        );

    }


    // ==========================================
    // DISPLAY ALBUMS
    // ==========================================

    await displayAlbums();


    // ==========================================
    // PLAY / PAUSE
    // ==========================================

    play.addEventListener("click", () => {

        if (currentSong.paused) {

            currentSong.play();

            play.src = "img/pause.svg";

        } else {

            currentSong.pause();

            play.src = "img/play.svg";

        }

    });


    // ==========================================
    // TIME UPDATE
    // ==========================================

    currentSong.addEventListener(
        "timeupdate",
        () => {

            document.querySelector(
                ".songtime"
            ).innerHTML =

                `${secondsToMinutesSeconds(
                    currentSong.currentTime
                )} / ${secondsToMinutesSeconds(
                    currentSong.duration
                )}`;


            if (currentSong.duration) {

                document.querySelector(
                    ".circle"
                ).style.left =

                    (
                        currentSong.currentTime /
                        currentSong.duration
                    ) * 100 + "%";

            }

        }
    );


    // ==========================================
    // SEEK BAR
    // ==========================================

    document.querySelector(
        ".seekbar"
    ).addEventListener(
        "click",
        e => {

            let percent =
                (e.offsetX /
                    e.target.getBoundingClientRect().width
                ) * 100;


            document.querySelector(
                ".circle"
            ).style.left =
                percent + "%";


            if (currentSong.duration) {

                currentSong.currentTime =
                    (
                        currentSong.duration *
                        percent
                    ) / 100;

            }

        }
    );


    // ==========================================
    // HAMBURGER
    // ==========================================

    document.querySelector(
        ".hamburger"
    ).addEventListener(
        "click",
        () => {

            document.querySelector(
                ".left"
            ).style.left = "0";

        }
    );


    // ==========================================
    // CLOSE SIDEBAR
    // ==========================================

    document.querySelector(
        ".close"
    ).addEventListener(
        "click",
        () => {

            document.querySelector(
                ".left"
            ).style.left = "-130%";

        }
    );


    // ==========================================
    // PREVIOUS
    // ==========================================

    previous.addEventListener(
        "click",
        () => {

            currentSong.pause();


            let currentTrack =
                decodeURIComponent(
                    currentSong.src
                        .split("/")
                        .pop()
                );


            let index =
                songs.indexOf(currentTrack);


            if (index > 0) {

                playMusic(
                    songs[index - 1]
                );

            }

        }
    );


    // ==========================================
    // NEXT
    // ==========================================

    next.addEventListener(
        "click",
        () => {

            currentSong.pause();


            let currentTrack =
                decodeURIComponent(
                    currentSong.src
                        .split("/")
                        .pop()
                );


            let index =
                songs.indexOf(currentTrack);


            if (
                index >= 0 &&
                index + 1 < songs.length
            ) {

                playMusic(
                    songs[index + 1]
                );

            }

        }
    );


    // ==========================================
    // VOLUME
    // ==========================================

    document.querySelector(
        ".range input"
    ).addEventListener(
        "change",
        e => {

            currentSong.volume =
                parseInt(e.target.value) / 100;


            if (currentSong.volume > 0) {

                document.querySelector(
                    ".volume > img"
                ).src =
                    document.querySelector(
                        ".volume > img"
                    ).src.replace(
                        "mute.svg",
                        "volume.svg"
                    );

            }

        }
    );


    // ==========================================
    // MUTE
    // ==========================================

    document.querySelector(
        ".volume > img"
    ).addEventListener(
        "click",
        e => {

            if (
                e.target.src.includes(
                    "volume.svg"
                )
            ) {

                e.target.src =
                    e.target.src.replace(
                        "volume.svg",
                        "mute.svg"
                    );

                currentSong.volume = 0;

                document.querySelector(
                    ".range input"
                ).value = 0;

            } else {

                e.target.src =
                    e.target.src.replace(
                        "mute.svg",
                        "volume.svg"
                    );

                currentSong.volume = 0.10;

                document.querySelector(
                    ".range input"
                ).value = 10;

            }

        }
    );

}


// ==========================================
// START
// ==========================================

main();