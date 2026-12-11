import CollectionView from "../../components/CollectionView.jsx";

export default function CasualCollection({ navigate }) {
  return (
    <CollectionView
      type="casual"
      showSilhouette={false}
      showFitting={false}
      navigate={navigate}
      hero={{
        eyebrow: "Everyday Elegance",
        title: "Casual wear, considered",
        subtitle:
          "Dresses, tops, sets, and loungewear made for the everyday — soft fabrics, easy fits, and quiet luxury.",
        bg: "bg-gradient-to-b from-cream-200 to-cream-100",
      }}
    />
  );
}
