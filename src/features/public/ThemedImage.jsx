// Shows the light-mode image in light mode and the main image otherwise.
// Without a light image, one image is shown in both themes. CSS does the switching (see .themed in public.css).
export default function ThemedImage({ dark, light, className = '', alt = '', loading = 'lazy' }) {
  if (!dark) return null;
  if (!light) return <img className={className} src={dark} alt={alt} loading={loading} />;
  return (
    <>
      <img className={`${className} themed__d`} src={dark} alt={alt} loading={loading} />
      <img className={`${className} themed__l`} src={light} alt={alt} loading={loading} />
    </>
  );
}
