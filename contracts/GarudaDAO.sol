// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract GarudaDAO is Ownable, ReentrancyGuard {
    IERC20 public garudaToken;

    struct Proposal {
        uint256 id;
        string description;
        uint256 yesVotes;
        uint256 noVotes;
        uint256 endTime;
        bool executed;
        address creator;
    }

    uint256 public proposalCount;
    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    event ProposalCreated(uint256 indexed id, string description, address creator, uint256 endTime);
    event Voted(uint256 indexed proposalId, address voter, bool support, uint256 weight);
    event ProposalExecuted(uint256 indexed proposalId, bool passed);

    constructor(address _garudaToken) Ownable(msg.sender) {
        garudaToken = IERC20(_garudaToken);
    }

    /**
     * @dev Create a new proposal. User must have at least 100 GDT to propose.
     */
    function createProposal(string memory _description, uint256 _durationInDays) external {
        require(garudaToken.balanceOf(msg.sender) >= 100 * 10**18, "Requires minimum 100 GDT to propose");
        require(_durationInDays > 0 && _durationInDays <= 30, "Invalid duration");

        proposalCount++;
        uint256 endTime = block.timestamp + (_durationInDays * 1 days);
        
        proposals[proposalCount] = Proposal({
            id: proposalCount,
            description: _description,
            yesVotes: 0,
            noVotes: 0,
            endTime: endTime,
            executed: false,
            creator: msg.sender
        });

        emit ProposalCreated(proposalCount, _description, msg.sender, endTime);
    }

    /**
     * @dev Vote on an active proposal. Voting weight is based on GDT balance.
     */
    function vote(uint256 _proposalId, bool _support) external nonReentrant {
        Proposal storage proposal = proposals[_proposalId];
        require(proposal.id != 0, "Proposal does not exist");
        require(block.timestamp < proposal.endTime, "Voting period has ended");
        require(!hasVoted[_proposalId][msg.sender], "Already voted on this proposal");

        uint256 weight = garudaToken.balanceOf(msg.sender);
        require(weight > 0, "No voting power (0 GDT)");

        if (_support) {
            proposal.yesVotes += weight;
        } else {
            proposal.noVotes += weight;
        }

        hasVoted[_proposalId][msg.sender] = true;

        emit Voted(_proposalId, msg.sender, _support, weight);
    }

    /**
     * @dev Mark a proposal as executed after voting period ends.
     */
    function executeProposal(uint256 _proposalId) external {
        Proposal storage proposal = proposals[_proposalId];
        require(proposal.id != 0, "Proposal does not exist");
        require(block.timestamp >= proposal.endTime, "Voting is still active");
        require(!proposal.executed, "Proposal already executed");

        proposal.executed = true;
        bool passed = proposal.yesVotes > proposal.noVotes;

        emit ProposalExecuted(_proposalId, passed);
    }

    /**
     * @dev Helper to get proposal details since structs with mappings can be tricky in some ABIs.
     */
    function getProposal(uint256 _proposalId) external view returns (
        string memory description,
        uint256 yesVotes,
        uint256 noVotes,
        uint256 endTime,
        bool executed,
        address creator
    ) {
        Proposal memory p = proposals[_proposalId];
        return (p.description, p.yesVotes, p.noVotes, p.endTime, p.executed, p.creator);
    }
}
