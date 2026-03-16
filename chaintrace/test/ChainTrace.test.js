const { expect } = require("chai");
const { ethers }  = require("hardhat");

describe("ChainTrace — Full Test Suite", function () {
  let traceability, certification, accessControl;
  let owner, producer, auditor, addr1;

  beforeEach(async () => {
    [owner, producer, auditor, addr1] = await ethers.getSigners();

    const AC = await ethers.getContractFactory("ChainAccessControl");
    accessControl = await AC.deploy();

    const T = await ethers.getContractFactory("Traceability");
    traceability = await T.deploy();

    const C = await ethers.getContractFactory("Certification");
    certification = await C.deploy();
  });

  // ─── Traceability Tests ────────────────────────────────────────────────────
  describe("Traceability Contract", () => {
    it("Should register a product", async () => {
      const tx = await traceability.addProduct(
        "Laptop Dell XPS", "Electronics", "Casablanca, MA", "BATCH-001", "QmHash123"
      );
      await tx.wait();
      const product = await traceability.getProduct(1);
      expect(product.name).to.equal("Laptop Dell XPS");
      expect(product.status).to.equal(0); // Created
    });

    it("Should update product status", async () => {
      await traceability.addProduct("Phone", "Electronics", "Rabat", "B002", "");
      await traceability.updateStatus(1, 1, "Shipped to warehouse"); // InTransit
      const product = await traceability.getProduct(1);
      expect(product.status).to.equal(1); // InTransit
    });

    it("Should record full history", async () => {
      await traceability.addProduct("Vaccine", "Pharma", "Casablanca", "B003", "");
      await traceability.updateStatus(1, 1, "In Transit");
      await traceability.updateStatus(1, 2, "Quality Check");
      await traceability.updateStatus(1, 3, "Delivered");
      const hist = await traceability.getHistory(1);
      expect(hist.length).to.equal(4); // Created + 3 updates
    });

    it("Should reject empty product name", async () => {
      await expect(
        traceability.addProduct("", "Electronics", "MA", "B004", "")
      ).to.be.revertedWith("Name cannot be empty");
    });

    it("Should reject update for non-existent product", async () => {
      await expect(
        traceability.updateStatus(999, 1, "test")
      ).to.be.revertedWith("Product does not exist");
    });
  });

  // ─── Access Control Tests ──────────────────────────────────────────────────
  describe("Access Control (Cybersecurity)", () => {
    it("Should assign roles correctly", async () => {
      const PRODUCER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("PRODUCER_ROLE"));
      await accessControl.assignRole(producer.address, PRODUCER_ROLE);
      const has = await accessControl.hasRole(PRODUCER_ROLE, producer.address);
      expect(has).to.be.true;
    });

    it("Should prevent unauthorized role assignment", async () => {
      const PRODUCER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("PRODUCER_ROLE"));
      await expect(
        accessControl.connect(addr1).assignRole(addr1.address, PRODUCER_ROLE)
      ).to.be.reverted;
    });
  });

  // ─── Certification Tests ───────────────────────────────────────────────────
  describe("Certification Contract", () => {
    it("Should verify authorized issuer", async () => {
      expect(await certification.authorizedIssuers(owner.address)).to.be.true;
    });

    it("Should authorize and revoke issuers", async () => {
      await certification.authorizeIssuer(auditor.address);
      expect(await certification.authorizedIssuers(auditor.address)).to.be.true;
      await certification.revokeIssuer(auditor.address);
      expect(await certification.authorizedIssuers(auditor.address)).to.be.false;
    });
  });
});
