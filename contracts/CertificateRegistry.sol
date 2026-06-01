// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract CertificateRegistry {
    struct Certificate {
        string studentName;
        string courseName;
        string institution;
        uint256 issuedAt;
        bool exists;
    }

    address public owner;
    mapping(bytes32 => Certificate) private certificates;

    event CertificateIssued(bytes32 indexed certHash, string studentName, string courseName, string institution, uint256 issuedAt);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function issueCertificate(
        bytes32 certHash,
        string calldata studentName,
        string calldata courseName,
        string calldata institution
    ) external onlyOwner {
        require(!certificates[certHash].exists, "Certificate already exists");
        certificates[certHash] = Certificate({
            studentName: studentName,
            courseName: courseName,
            institution: institution,
            issuedAt: block.timestamp,
            exists: true
        });
        emit CertificateIssued(certHash, studentName, courseName, institution, block.timestamp);
    }

    function verifyCertificate(bytes32 certHash)
        external
        view
        returns (
            bool exists,
            string memory studentName,
            string memory courseName,
            string memory institution,
            uint256 issuedAt
        )
    {
        Certificate memory cert = certificates[certHash];
        return (cert.exists, cert.studentName, cert.courseName, cert.institution, cert.issuedAt);
    }
}
