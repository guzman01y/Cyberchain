// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title Traceability
 * @dev PFA 4CIRR G5 - EMSI 2025-2026
 * @notice Manages product lifecycle on the blockchain with full traceability
 */
contract Traceability is AccessControl, ReentrancyGuard {

    // ─── Roles ────────────────────────────────────────────────────────────────
    bytes32 public constant ADMIN_ROLE     = keccak256("ADMIN_ROLE");
    bytes32 public constant PRODUCER_ROLE  = keccak256("PRODUCER_ROLE");
    bytes32 public constant AUDITOR_ROLE   = keccak256("AUDITOR_ROLE");

    // ─── Structs ──────────────────────────────────────────────────────────────
    struct Product {
        uint256 id;
        string  name;
        string  category;
        string  origin;
        string  batchNumber;
        string  ipfsHash;       // document stored on IPFS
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
        bytes32 txHash;         // keccak of note for integrity
    }

    enum Status {
        Created,
        InTransit,
        QualityCheck,
        Delivered,
        Certified,
        Recalled
    }

    // ─── State ────────────────────────────────────────────────────────────────
    uint256 private _productCount;
    mapping(uint256 => Product)        public products;
    mapping(uint256 => HistoryEntry[]) public history;
    mapping(address => uint256[])      public ownerProducts;

    // ─── Events ───────────────────────────────────────────────────────────────
    event ProductRegistered(uint256 indexed id, string name, address indexed owner);
    event StatusUpdated(uint256 indexed id, Status newStatus, address indexed actor);
    event OwnershipTransferred(uint256 indexed id, address indexed from, address indexed to);
    event ProductRecalled(uint256 indexed id, string reason);

    // ─── Constructor ──────────────────────────────────────────────────────────
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE,   msg.sender);
        _grantRole(PRODUCER_ROLE, msg.sender);
        _grantRole(AUDITOR_ROLE, msg.sender);
    }

    // ─── Modifiers ────────────────────────────────────────────────────────────
    modifier productExists(uint256 _id) {
        require(products[_id].exists, "Product does not exist");
        _;
    }

    // ─── Write Functions ──────────────────────────────────────────────────────

    /**
     * @notice Register a new product on the blockchain
     */
    function addProduct(
        string memory _name,
        string memory _category,
        string memory _origin,
        string memory _batchNumber,
        string memory _ipfsHash
    ) external onlyRole(PRODUCER_ROLE) nonReentrant returns (uint256) {
        require(bytes(_name).length > 0, "Name cannot be empty");

        _productCount++;
        uint256 id = _productCount;

        products[id] = Product({
            id:          id,
            name:        _name,
            category:    _category,
            origin:      _origin,
            batchNumber: _batchNumber,
            ipfsHash:    _ipfsHash,
            owner:       msg.sender,
            status:      Status.Created,
            createdAt:   block.timestamp,
            updatedAt:   block.timestamp,
            exists:      true
        });

        history[id].push(HistoryEntry({
            status:    Status.Created,
            actor:     msg.sender,
            note:      "Product registered",
            timestamp: block.timestamp,
            txHash:    keccak256(abi.encodePacked(_name, msg.sender, block.timestamp))
        }));

        ownerProducts[msg.sender].push(id);
        emit ProductRegistered(id, _name, msg.sender);
        return id;
    }

    /**
     * @notice Update product status along the supply chain
     */
    function updateStatus(
        uint256 _id,
        Status  _status,
        string  memory _note
    ) external productExists(_id) nonReentrant {
        require(
            hasRole(ADMIN_ROLE, msg.sender) ||
            hasRole(PRODUCER_ROLE, msg.sender) ||
            products[_id].owner == msg.sender,
            "Not authorized"
        );

        products[_id].status    = _status;
        products[_id].updatedAt = block.timestamp;

        history[_id].push(HistoryEntry({
            status:    _status,
            actor:     msg.sender,
            note:      _note,
            timestamp: block.timestamp,
            txHash:    keccak256(abi.encodePacked(_id, _status, msg.sender, block.timestamp))
        }));

        emit StatusUpdated(_id, _status, msg.sender);
    }

    /**
     * @notice Transfer ownership of a product
     */
    function transferProductOwnership(
        uint256 _id,
        address _newOwner
    ) external productExists(_id) nonReentrant {
        require(products[_id].owner == msg.sender || hasRole(ADMIN_ROLE, msg.sender), "Not owner");
        require(_newOwner != address(0), "Invalid address");

        address oldOwner = products[_id].owner;
        products[_id].owner = _newOwner;
        ownerProducts[_newOwner].push(_id);

        emit OwnershipTransferred(_id, oldOwner, _newOwner);
    }

    // ─── Read Functions ───────────────────────────────────────────────────────

    function getProduct(uint256 _id) external view productExists(_id) returns (Product memory) {
        return products[_id];
    }

    function getHistory(uint256 _id) external view productExists(_id) returns (HistoryEntry[] memory) {
        return history[_id];
    }

    function getOwnerProducts(address _owner) external view returns (uint256[] memory) {
        return ownerProducts[_owner];
    }

    function totalProducts() external view returns (uint256) {
        return _productCount;
    }
}
