const images = import.meta.glob('../assets/*.{png,jpg,jpeg}', {
  eager: true, import: 'default', query: '?url',
});

export function imageUrl(image) {
  return images['../assets/' + image] || image;
}
