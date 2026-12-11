import CollectionView from "../../components/CollectionView.jsx";

export default function BridalCollection({ navigate }) {
  return (
    <CollectionView
      type="bridal"
      showSilhouette
      showFitting
      navigate={navigate}
      hero={{
        eyebrow: "The Bridal Collection",
        title: "Gowns for the chapter that's yours alone",
        subtitle:
          "Wedding gowns, bridesmaid dresses, and accessories — refined silhouettes in lace, satin, and chiffon, ready for your fitting.",
        bg: "bg-gradient-to-b from-blush-100 to-cream-100",
      }}
    />
  );
}
