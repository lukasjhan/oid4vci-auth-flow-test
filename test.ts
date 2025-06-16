console.log("Hello World!");

import axios from "axios";
import { bytesToHex as toHex, randomBytes } from "@noble/hashes/utils";
import { uint8ArrayToBase64Url } from "@sd-jwt/utils";
import { sha256 } from "@sd-jwt/hash";

function genCodeVerifier() {
  return "QlYd78r1CttqbH2CUhOGD5O_saCQBRd00_cZ1J92oLg";
  return uint8ArrayToBase64Url(randomBytes(32));
}

function codeChallenge(code_verifier: string) {
  return uint8ArrayToBase64Url(sha256(code_verifier));
}

const uuid = "ea4e1ece-9610-4f16-b9a6-4f940b703a53";

const key = {
  kty: "EC",
  d: "Dp96ALOQEBz-6u8sJ9OItP-K5kvr_G2WqKfrmzBbc78",
  use: "sig",
  crv: "P-256",
  kid: "key1",
  x: "l1DMq6aEvbfvOABuUOv1zFLXCOxtcOMZB3IIq2HHMIs",
  y: "gqJiF6S1vHsG8Fl4erydPHrX1jVv2t-x0tCP0cquzes",
  alg: "ES256",
};

(async () => {
  try {
    const offer = await axios.get(
      `https://funke.animo.id/oid4vci/188e2459-6da8-4431-9062-2fcdac274f41/offers/${uuid}`
    );

    console.log(offer.data);
    const code_verifier = genCodeVerifier();
    const code_challenge = codeChallenge(code_verifier);

    const { issuer_state, authorization_server } =
      offer.data.grants.authorization_code;

    const url = new URL("https://funke.animo.id/provider/auth");
    url.searchParams.set("response_type", "code");
    url.searchParams.set("client_id", "wallet");
    url.searchParams.set("state", issuer_state);
    url.searchParams.set("code_challenge", code_challenge);
    url.searchParams.set("code_challenge_method", "S256");
    url.searchParams.set(
      "redirect_uri",
      "io.mosip.residentapp.inji://oauthredirect"
    );
    url.searchParams.set("scope", "openid");
    url.searchParams.set(
      "authorization_details",
      JSON.stringify({
        type: "openid_credential",
        credential_configuration_id: "arf-pid-sd-jwt-dc-sd-jwt",
      })
    );
    url.searchParams.set(
      "resource",
      "https://funke.animo.id/oid4vci/188e2459-6da8-4431-9062-2fcdac274f41"
    );
    url.searchParams.set("issuer_state", issuer_state);

    const loginUrl = url.href;
    console.log({ loginUrl, code_verifier, issuer_state });
  } catch (err) {
    console.error(err);
  }
})();
