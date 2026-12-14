const sliderConfig = {
    "slidesToShow": 6,
    "slidesToScroll": 1,
    "autoplay": true,
    "autoplaySpeed": 0, // Set to 0 for constant motion
    "speed": 10000,      // Adjust this to control the "scrolling" speed (higher is slower)
    "cssEase": 'linear', // Required for smooth marquee effect
    "arrows": false,     // Marquees usually don't have arrows
    "infinite": true,
    "pauseOnHover": false,
    "draggable": false,
    "swipe": false,
    "touchMove": false,

    responsive: [
        {
            breakpoint: 1300,
            settings: {
                "slidesToShow": 4,
            }
        },
        {
            breakpoint: 800,
            settings: {
                "slidesToShow": 3,
            }
        },
        {
            breakpoint: 600,
            settings: {
                "slidesToShow": 2,
            }
        },
    ]
};


export default sliderConfig;