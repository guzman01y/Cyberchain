import React, { useState } from "react";

const CONTRACTS = [
  {
    name: "Traceability.sol",
    address: "0x742d...8e4f",
    status: "Deployed",
    gas: "843,291",
    block: "#8,198",
    color: "#10b981",
    functions: [
      { name: "addProduct()", type: "write", role: "PRODUCER_ROLE" },
      { name: "updateStatus()", type: "write", role: "Owner / ADMIN" },
      { name: "transferProductOwnership()", type: "write", role: "Owner" },
      { name: "getProduct()", type: "read", role: "Public" },
      { name: "getHistory()", type: "read", role: "Public" },
      { name: "getOwnerProducts()", type: "read", role: "Public" },
      { name: "totalProducts()", type: "read", role: "Public" },
    ],
    source: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract Traceability is AccessControl, ReentrancyGuard {

    bytes32 public constant PRODUCER_ROLE = keccak256("PRODUCER_ROLE");

    struct Product {
        uint256 id;
        string  name;
        string  category;
        string  origin;
        string  batchNumber;
        string  ipfsHash;
        address owner;
        Status  status;
        uint256 createdAt;
        uint256 updatedAt;
        bool    exists;
    }

    struct HistoryEntry {
        Status  status;
        address actor;
        string  note;
        uint256 timestamp;
        bytes32 txHash;
    }

    enum Status {
        Created, InTransit, QualityCheck,
        Delivered, Certified, Recalled
    }

    uint256 private _productCount;
    mapping(uint256 => Product)        public products;
    mapping(uint256 => HistoryEntry[]) public history;
    mapping(address => uint256[])      public ownerProducts;

    event ProductRegistered(uint256 indexed id, string name, address indexed owner);
    event StatusUpdated(uint256 indexed id, Status newStatus, address indexed actor);

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(PRODUCER_ROLE, msg.sender);
    }

    function addProduct(
        string memory _name, string memory _category,
        string memory _origin, string memory _batchNumber,
        string memory _ipfsHash
    ) external onlyRole(PRODUCER_ROLE) nonReentrant returns (uint256) {
        require(bytes(_name).length > 0, "Name cannot be empty");
        _productCount++;
        products[_productCount] = Product(
            _productCount, _name, _category, _origin,
            _batchNumber, _ipfsHash, msg.sender,
            Status.Created, block.timestamp, block.timestamp, true
        );
        history[_productCount].push(HistoryEntry(
            Status.Created, msg.sender, "Product registered",
            block.timestamp,
            keccak256(abi.encodePacked(_name, msg.sender, block.timestamp))
        ));
        ownerProducts[msg.sender].push(_productCount);
        emit ProductRegistered(_productCount, _name, msg.sender);
        return _productCount;
    }

    function updateStatus(uint256 _id, Status _status, string memory _note)
        external {
        require(products[_id].exists, "Product does not exist");
        products[_id].status    = _status;
        products[_id].updatedAt = block.timestamp;
        history[_id].push(HistoryEntry(
            _status, msg.sender, _note, block.timestamp,
            keccak256(abi.encodePacked(_id, _status, msg.sender, block.timestamp))
        ));
        emit StatusUpdated(_id, _status, msg.sender);
    }

    function getProduct(uint256 _id) external view returns (Product memory) {
        require(products[_id].exists, "Product does not exist");
        return products[_id];
    }

    function getHistory(uint256 _id) external view returns (HistoryEntry[] memory) {
        return history[_id];
    }

    function totalProducts() external view returns (uint256) {
        return _productCount;
    }
}`
  },
  {
    name: "Certification.sol",
    address: "0x9a1b...3c7d",
    status: "Deployed",
    gas: "612,445",
    block: "#8,204",
    color: "#3b82f6",
    functions: [
      { name: "issueCertificate()", type: "write", role: "Authorized Issuer" },
      { name: "revokeCertificate()", type: "write", role: "Owner" },
      { name: "authorizeIssuer()", type: "write", role: "Owner" },
      { name: "verifyCertificate()", type: "read", role: "Public" },
      { name: "totalCertificates()", type: "read", role: "Public" },
    ],
    source: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";

contract Certification is Ownable, ReentrancyGuard {
    using ECDSA for bytes32;

    struct Certificate {
        uint256 productId;
        address issuer;
        string  certType;
        string  ipfsDocHash;
        bytes32 dataHash;
        uint256 issuedAt;
        uint256 expiresAt;
        bool    revoked;
        bool    exists;
    }

    mapping(uint256 => Certificate) public certificates;
    mapping(address => bool)        public authorizedIssuers;
    uint256 private _certCount;

    event CertificateIssued(uint256 certId, uint256 productId, address issuer);
    event CertificateRevoked(uint256 certId, string reason);

    constructor() Ownable(msg.sender) {
        authorizedIssuers[msg.sender] = true;
    }

    function issueCertificate(
        uint256 _productId, string memory _certType,
        string memory _ipfsDocHash, uint256 _validDays,
        bytes memory _signature
    ) external nonReentrant returns (uint256) {
        require(authorizedIssuers[msg.sender], "Not authorized");

        // Verify ECDSA signature
        bytes32 msgHash = keccak256(abi.encodePacked(
            _productId, _certType, msg.sender
        ));
        bytes32 ethHash = MessageHashUtils.toEthSignedMessageHash(msgHash);
        address signer  = ECDSA.recover(ethHash, _signature);
        require(signer == msg.sender, "Invalid signature");

        _certCount++;
        certificates[_certCount] = Certificate(
            _productId, msg.sender, _certType, _ipfsDocHash,
            keccak256(abi.encodePacked(_certCount, _productId, msg.sender)),
            block.timestamp, block.timestamp + (_validDays * 1 days),
            false, true
        );
        emit CertificateIssued(_certCount, _productId, msg.sender);
        return _certCount;
    }

    function verifyCertificate(uint256 _certId) external view returns (
        bool valid, bool expired, bool revoked, string memory certType
    ) {
        Certificate storage c = certificates[_certId];
        require(c.exists, "Not found");
        valid    = !c.revoked && block.timestamp <= c.expiresAt;
        expired  = block.timestamp > c.expiresAt;
        revoked  = c.revoked;
        certType = c.certType;
    }
}`
  },
  {
    name: "ChainAccessControl.sol",
    address: "0x3f7c...1a2b",
    status: "Deployed",
    gas: "421,883",
    block: "#8,191",
    color: "#8b5cf6",
    functions: [
      { name: "assignRole()", type: "write", role: "ADMIN_ROLE" },
      { name: "removeRole()", type: "write", role: "ADMIN_ROLE" },
      { name: "hasAnyRole()", type: "read", role: "Public" },
    ],
    source: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

contract ChainAccessControl is AccessControl {

    bytes32 public constant ADMIN_ROLE       = keccak256("ADMIN_ROLE");
    bytes32 public constant PRODUCER_ROLE    = keccak256("PRODUCER_ROLE");
    bytes32 public constant TRANSPORTER_ROLE = keccak256("TRANSPORTER_ROLE");
    bytes32 public constant AUDITOR_ROLE     = keccak256("AUDITOR_ROLE");
    bytes32 public constant REGULATOR_ROLE   = keccak256("REGULATOR_ROLE");

    // Rate limiting — DoS prevention
    mapping(address => uint256) public lastActionTime;
    mapping(address => uint256) public actionCount;
    uint256 public constant RATE_LIMIT_WINDOW = 1 minutes;
    uint256 public constant MAX_ACTIONS       = 10;

    event RoleAssigned(address account, bytes32 role, address by);
    event SuspiciousActivity(address account, string reason);

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
    }

    modifier rateLimit() {
        if (block.timestamp - lastActionTime[msg.sender] < RATE_LIMIT_WINDOW) {
            actionCount[msg.sender]++;
            if (actionCount[msg.sender] > MAX_ACTIONS) {
                emit SuspiciousActivity(msg.sender, "Rate limit exceeded");
                revert("Rate limit exceeded");
            }
        } else {
            lastActionTime[msg.sender] = block.timestamp;
            actionCount[msg.sender]    = 1;
        }
        _;
    }

    function assignRole(address _account, bytes32 _role)
        external onlyRole(ADMIN_ROLE) rateLimit {
        _grantRole(_role, _account);
        emit RoleAssigned(_account, _role, msg.sender);
    }

    function hasAnyRole(address _account) external view returns (
        bool isAdmin, bool isProducer, bool isTransporter,
        bool isAuditor, bool isRegulator
    ) {
        isAdmin       = hasRole(ADMIN_ROLE,       _account);
        isProducer    = hasRole(PRODUCER_ROLE,    _account);
        isTransporter = hasRole(TRANSPORTER_ROLE, _account);
        isAuditor     = hasRole(AUDITOR_ROLE,     _account);
        isRegulator   = hasRole(REGULATOR_ROLE,   _account);
    }
}`
  }
];

export default function Contracts() {
  const [selected, setSelected] = useState(0);
  const contract = CONTRACTS[selected];

  return (
    <div>
      <h1 className="section-title">Smart Contracts</h1>

      <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
        {CONTRACTS.map((c, i) => (
          <div
            key={c.name}
            onClick={() => setSelected(i)}
            style={{
              flex: 1, padding: "14px 16px", borderRadius: 10, cursor: "pointer",
              border: `2px solid ${selected === i ? c.color : "#e8eaed"}`,
              background: selected === i ? `${c.color}08` : "#fff",
              transition: "all 0.15s"
            }}
          >
            <div style={{ fontWeight: 600, fontSize: 13, color: selected === i ? c.color : "#111827" }}>{c.name}</div>
            <div className="text-sm text-muted" style={{ marginTop: 4 }}>
              <span className="badge badge-green">{c.status}</span>
              <span style={{ marginLeft: 8 }}>Gas: {c.gas}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="card-grid">
        <div className="card">
          <div className="card-title">Contract Info</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
            {[
              { k: "Address",  v: contract.address },
              { k: "Network",  v: "localhost:8545 (Hardhat)" },
              { k: "Compiler", v: "Solidity ^0.8.20" },
              { k: "Gas Used", v: contract.gas },
              { k: "Block",    v: contract.block },
              { k: "License",  v: "MIT" },
            ].map(({ k, v }) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="text-muted">{k}</span>
                <span className="mono">{v}</span>
              </div>
            ))}
          </div>

          <hr className="divider" />
          <div className="card-title" style={{ marginBottom: 10 }}>Functions</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {contract.functions.map(f => (
              <div key={f.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12 }}>
                <span className="mono" style={{ color: "#111827" }}>{f.name}</span>
                <div style={{ display: "flex", gap: 6 }}>
                  <span className={`badge ${f.type === "write" ? "badge-amber" : "badge-green"}`}>{f.type}</span>
                  <span className="badge badge-gray">{f.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-title">Solidity Source — {contract.name}</div>
          <pre style={{ maxHeight: 500, overflowY: "auto" }}>{contract.source}</pre>
        </div>
      </div>
    </div>
  );
}
