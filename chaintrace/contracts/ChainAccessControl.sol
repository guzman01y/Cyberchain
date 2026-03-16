// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title ChainAccessControl
 * @dev Cybersecurity: Role-based access control for all contracts
 * Roles: Admin, Producer, Transporter, Auditor, Regulator
 */
contract ChainAccessControl is AccessControl {

    bytes32 public constant ADMIN_ROLE       = keccak256("ADMIN_ROLE");
    bytes32 public constant PRODUCER_ROLE    = keccak256("PRODUCER_ROLE");
    bytes32 public constant TRANSPORTER_ROLE = keccak256("TRANSPORTER_ROLE");
    bytes32 public constant AUDITOR_ROLE     = keccak256("AUDITOR_ROLE");
    bytes32 public constant REGULATOR_ROLE   = keccak256("REGULATOR_ROLE");

    // ── Rate limiting (cybersecurity: prevent spam/DoS) ──────────────────────
    mapping(address => uint256) public lastActionTime;
    mapping(address => uint256) public actionCount;
    uint256 public constant RATE_LIMIT_WINDOW = 1 minutes;
    uint256 public constant MAX_ACTIONS       = 10;

    event RoleAssigned(address indexed account, bytes32 role, address indexed by);
    event RoleRemoved(address indexed account, bytes32 role, address indexed by);
    event SuspiciousActivity(address indexed account, string reason);

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE,       msg.sender);
        _grantRole(PRODUCER_ROLE,    msg.sender);
        _grantRole(AUDITOR_ROLE,     msg.sender);
        _grantRole(REGULATOR_ROLE,   msg.sender);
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

    function removeRole(address _account, bytes32 _role)
        external onlyRole(ADMIN_ROLE) {
        _revokeRole(_role, _account);
        emit RoleRemoved(_account, _role, msg.sender);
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
}
