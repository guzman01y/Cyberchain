// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";

/**
 * @title Certification
 * @dev Handles digital certificates for products — cybersecurity layer
 */
contract Certification is Ownable, ReentrancyGuard {
    using ECDSA for bytes32;

    struct Certificate {
        uint256 productId;
        address issuer;
        string  certType;       // ISO, CE, Halal, etc.
        string  ipfsDocHash;    // document hash on IPFS
        bytes32 dataHash;       // keccak256 of certificate data
        uint256 issuedAt;
        uint256 expiresAt;
        bool    revoked;
        bool    exists;
    }

    mapping(uint256 => Certificate) public certificates;
    mapping(uint256 => uint256)     public productCertificate; // productId => certId
    mapping(address => bool)        public authorizedIssuers;
    uint256 private _certCount;

    event CertificateIssued(uint256 indexed certId, uint256 indexed productId, address issuer);
    event CertificateRevoked(uint256 indexed certId, string reason);
    event IssuerAuthorized(address indexed issuer);
    event IssuerRevoked(address indexed issuer);

    constructor() Ownable(msg.sender) {
        authorizedIssuers[msg.sender] = true;
    }

    modifier onlyIssuer() {
        require(authorizedIssuers[msg.sender], "Not an authorized issuer");
        _;
    }

    function authorizeIssuer(address _issuer) external onlyOwner {
        authorizedIssuers[_issuer] = true;
        emit IssuerAuthorized(_issuer);
    }

    function revokeIssuer(address _issuer) external onlyOwner {
        authorizedIssuers[_issuer] = false;
        emit IssuerRevoked(_issuer);
    }

    /**
     * @notice Issue a certificate for a product
     * @param _signature — ECDSA signature proving issuer authorization
     */
    function issueCertificate(
        uint256 _productId,
        string  memory _certType,
        string  memory _ipfsDocHash,
        uint256 _validDays,
        bytes   memory _signature
    ) external onlyIssuer nonReentrant returns (uint256) {

        // ── Cybersecurity: verify ECDSA signature ────────────────────────────
        bytes32 msgHash = keccak256(abi.encodePacked(_productId, _certType, msg.sender));
        bytes32 ethHash = MessageHashUtils.toEthSignedMessageHash(msgHash);
        address signer  = ECDSA.recover(ethHash, _signature);
        require(signer == msg.sender, "Invalid signature");

        _certCount++;
        uint256 certId = _certCount;

        bytes32 dataHash = keccak256(abi.encodePacked(
            certId, _productId, _certType, _ipfsDocHash, msg.sender, block.timestamp
        ));

        certificates[certId] = Certificate({
            productId:    _productId,
            issuer:       msg.sender,
            certType:     _certType,
            ipfsDocHash:  _ipfsDocHash,
            dataHash:     dataHash,
            issuedAt:     block.timestamp,
            expiresAt:    block.timestamp + (_validDays * 1 days),
            revoked:      false,
            exists:       true
        });

        productCertificate[_productId] = certId;
        emit CertificateIssued(certId, _productId, msg.sender);
        return certId;
    }

    /**
     * @notice Verify a certificate authenticity
     */
    function verifyCertificate(uint256 _certId) external view returns (
        bool valid, bool expired, bool revoked, string memory certType
    ) {
        Certificate storage c = certificates[_certId];
        require(c.exists, "Certificate not found");
        valid   = !c.revoked && block.timestamp <= c.expiresAt;
        expired = block.timestamp > c.expiresAt;
        revoked = c.revoked;
        certType = c.certType;
    }

    function revokeCertificate(uint256 _certId, string memory _reason) external onlyOwner {
        require(certificates[_certId].exists, "Not found");
        certificates[_certId].revoked = true;
        emit CertificateRevoked(_certId, _reason);
    }

    function totalCertificates() external view returns (uint256) {
        return _certCount;
    }
}
