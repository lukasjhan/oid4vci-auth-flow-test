console.log("Hello World!");

import axios from "axios";
import { SignJWT } from "jose";
import fs from "node:fs";

const uuid = "a427ead6-1091-4497-b3d3-88185cb525dc";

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
    const redirected_uri =
      "io.mosip.residentapp.inji://oauthredirect?code=fNpq7bg4nU71j3TefqRZOmEF9K54xMsBJwJEC1hCgZ-&state=6Qzc_CINxjElxHG1njYgrPPm4Q91618JYv-TObne5IQ&iss=https%3A%2F%2Ffunke.animo.id%2Fprovider";

    const code_verifier = "jwfdkip666Mqk4FP9rI5NXSc5WcQzX39sYz8fVDI0uM";
    const issuer_state = "6Qzc_CINxjElxHG1njYgrPPm4Q91618JYv-TObne5IQ";

    const code = new URL(redirected_uri).searchParams.get("code");

    console.log({ code });

    const token = await axios.post(
      `https://funke.animo.id/oid4vci/188e2459-6da8-4431-9062-2fcdac274f41/token`,
      {
        grant_type: "authorization_code",
        code,
        code_verifier,
        redirect_uri: "io.mosip.residentapp.inji://oauthredirect",
        authorization_details: JSON.stringify({
          type: "openid_credential",
          credential_configuration_id: "arf-pid-sd-jwt",
        }),
      },
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    const { access_token, c_nonce } = token.data;
    console.log({ access_token, c_nonce });

    const jwt = new SignJWT({
      aud: "https://funke.animo.id/oid4vci/188e2459-6da8-4431-9062-2fcdac274f41",
      nonce: c_nonce,
    })
      .setProtectedHeader({
        alg: "ES256",
        typ: "openid4vci-proof+jwt",
        jwk: {
          kty: "EC",
          crv: "P-256",
          x: "l1DMq6aEvbfvOABuUOv1zFLXCOxtcOMZB3IIq2HHMIs",
          y: "gqJiF6S1vHsG8Fl4erydPHrX1jVv2t-x0tCP0cquzes",
        },
      })
      .setIssuedAt()
      .sign(key);

    const proof = await jwt;

    console.log({ proof });

    const credential = await axios.post(
      "https://funke.animo.id/oid4vci/188e2459-6da8-4431-9062-2fcdac274f41/credential",
      {
        credential_configuration_id: "arf-pid-sd-jwt-dc-sd-jwt",
        proof: {
          proof_type: "jwt",
          jwt: proof,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      }
    );

    console.log(credential.data);

    fs.writeFileSync("credential.json", JSON.stringify(credential.data));
  } catch (err) {
    console.error(err);
  }
})();
