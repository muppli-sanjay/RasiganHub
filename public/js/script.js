// Hit counter - increments every time the page is accessed
document.addEventListener('DOMContentLoaded', function () {
  const movieIdElement = document.getElementById('movieId');
  if (movieIdElement) {
    const movieId = movieIdElement.value;

    fetch(`/api/movie/${movieId}/hitcount`) // Fetch current hitCount from the server
      .then(response => response.json())
      .then(data => {
        let hitCount = data.hitCount || 0; // Server value or 0 if undefined
        hitCount++;
        localStorage.setItem('hitCount', hitCount); // Store updated count in local storage
        console.log(`Movie blog viewed: ${hitCount} times`);
      })
      .catch(error => console.error('Error fetching hit count:', error));
  } else {
    console.warn('Movie ID not found.');
  }

  // Local storage logic for client-only hit count
  let localHitCount = localStorage.getItem('localHitCount') ? parseInt(localStorage.getItem('localHitCount'), 10) : 0;
  localHitCount++;
  localStorage.setItem('localHitCount', localHitCount);
  console.log(`Local movie blog viewed: ${localHitCount} times`);
});

// Cast member adding functionality
const addCastBtn = document.getElementById('addCastBtn');
const castList = document.querySelector('.castList');
const castDiv = document.querySelector('.castDiv');

if (addCastBtn && castList && castDiv) {
  addCastBtn.addEventListener('click', function () {
    const newCastMember = castDiv.cloneNode(true);
    const input = newCastMember.querySelector('input');
    input.value = '';
    castList.appendChild(newCastMember);
  });
} else {
  console.warn('Cast adding elements not found.');
}

// Movie update functionality
const updateMovieBtn = document.getElementById('updateMovieBtn');

if (updateMovieBtn) {
  updateMovieBtn.addEventListener('click', function () {
    const movieIdElement = document.getElementById('movieId');
    const titleElement = document.getElementById('movieTitle');
    const descriptionElement = document.getElementById('movieDescription');

    if (movieIdElement && titleElement && descriptionElement && castList) {
      const movieId = movieIdElement.value;
      const title = titleElement.value;
      const description = descriptionElement.value;
      const cast = Array.from(castList.querySelectorAll('input')).map(input => input.value);

      const updatedMovie = { title, description, cast };

      fetch(`/api/movie/${movieId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedMovie),
      })
        .then(response => {
          if (!response.ok) throw new Error('Network response was not ok');
          return response.json();
        })
        .then(data => {
          console.log('Movie updated successfully:', data);
          alert('Movie updated successfully!');
        })
        .catch(error => {
          console.error('Error updating movie:', error);
          alert('Error updating movie. Please try again.');
        });
    } else {
      console.warn('One or more movie update elements not found.');
    }
  });
} else {
  console.warn('Update movie button not found.');
}