import dsAcrylic from "../assets/tapes/ds-acrylic.jpg";
import dsDifferential from "../assets/tapes/ds-differential.jpg";
import dsHighbond from "../assets/tapes/ds-highbond.jpg";
import dsNonwoven from "../assets/tapes/ds-nonwoven.jpg";
import dsPet from "../assets/tapes/ds-pet.jpg";
import dsTissue from "../assets/tapes/ds-tissue.jpg";
import foamAcrylic from "../assets/tapes/foam-acrylic.jpg";
import foamEpdm from "../assets/tapes/foam-epdm.jpg";
import foamEva from "../assets/tapes/foam-eva.jpg";
import foamPe from "../assets/tapes/foam-pe.jpg";
import maskCrepe from "../assets/tapes/mask-crepe.jpg";
import maskFineline from "../assets/tapes/mask-fineline.jpg";
import maskGreen from "../assets/tapes/mask-green.jpg";
import maskHightemp from "../assets/tapes/mask-hightemp.jpg";
import specAlufoilScrim from "../assets/tapes/spec-alufoil-scrim.jpg";
import specAlufoil from "../assets/tapes/spec-alufoil.jpg";
import specCopper from "../assets/tapes/spec-copper.jpg";
import specFleece from "../assets/tapes/spec-fleece.jpg";
import specGlasscloth from "../assets/tapes/spec-glasscloth.jpg";
import specKapton from "../assets/tapes/spec-kapton.jpg";
import specProtection from "../assets/tapes/spec-protection.jpg";
import specPvc from "../assets/tapes/spec-pvc.jpg";

export const tapeImages = {
  "ds-tissue": dsTissue,
  "ds-nonwoven": dsNonwoven,
  "ds-pet": dsPet,
  "ds-acrylic": dsAcrylic,
  "ds-highbond": dsHighbond,
  "ds-differential": dsDifferential,
  "mask-crepe": maskCrepe,
  "mask-hightemp": maskHightemp,
  "mask-fineline": maskFineline,
  "mask-green": maskGreen,
  "foam-acrylic": foamAcrylic,
  "foam-pe": foamPe,
  "foam-eva": foamEva,
  "foam-epdm": foamEpdm,
  "spec-alufoil": specAlufoil,
  "spec-alufoil-scrim": specAlufoilScrim,
  "spec-kapton": specKapton,
  "spec-pvc": specPvc,
  "spec-protection": specProtection,
  "spec-fleece": specFleece,
  "spec-glasscloth": specGlasscloth,
  "spec-copper": specCopper,
} as const;

export type TapeImageKey = keyof typeof tapeImages;
